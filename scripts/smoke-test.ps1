# Smoke test do fluxo principal do Moedinha (API + proxy do frontend).
# Uso: powershell -ExecutionPolicy Bypass -File scripts/smoke-test.ps1
# O script cria uma conta real descartavel e percorre cadastro -> onboarding -> quiz -> lojinha.
# Obs.: mensagens sem acentos para evitar problemas de encoding no Windows PowerShell 5.1.

param(
  [string]$ApiBase = 'http://localhost:4000',
  [string]$WebBase = 'http://localhost:8080'
)

$ErrorActionPreference = 'Stop'
$script:failures = 0

function Write-Step([string]$message) {
  Write-Host ""
  Write-Host "== $message" -ForegroundColor Cyan
}

function Assert-True([bool]$condition, [string]$message) {
  if ($condition) {
    Write-Host "  [ok] $message" -ForegroundColor Green
  } else {
    Write-Host "  [FALHOU] $message" -ForegroundColor Red
    $script:failures += 1
  }
}

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Path,
    $Body,
    [string]$Token
  )

  $headers = @{}
  if ($Token) { $headers['Authorization'] = "Bearer $Token" }

  $request = @{
    Uri     = "$ApiBase$Path"
    Method  = $Method
    Headers = $headers
  }

  # POST/PATCH sempre levam corpo JSON (mesmo vazio), igual ao frontend
  if ($Method -eq 'POST' -or $Method -eq 'PATCH') {
    $request['ContentType'] = 'application/json'
    $request['Body'] = if ($null -ne $Body) { $Body | ConvertTo-Json -Depth 10 } else { '{}' }
  }

  Invoke-RestMethod @request
}

function Get-StatusCode($errorRecord) {
  return $errorRecord.Exception.Response.StatusCode.value__
}

Write-Step "1. Healthcheck da API"
$health = Invoke-Api -Method GET -Path '/health'
Assert-True ($health.status -eq 'ok') 'API responde /health com status ok'

Write-Step "2. Cadastro de conta nova (sem dados herdados)"
$slug = [guid]::NewGuid().ToString('N').Substring(0, 8)
$email = "conta.$slug@moedinha.test"
$register = Invoke-Api -Method POST -Path '/api/auth/register' -Body @{
  name     = 'Conta Smoke Test'
  email    = $email
  age      = 13
  password = 'senha123'
}

$token = $register.token
Assert-True ([bool]$token) 'cadastro cria sessao'
Assert-True ($register.state.user.email -eq $email) 'perfil novo carregado'
Assert-True (-not $register.state.user.onboardingCompleted) 'onboarding pendente no primeiro acesso'
Assert-True ($register.state.user.moedinhas -eq 0) 'saldo de $MOEDINHAS zerado'
Assert-True ($register.state.user.xp -eq 0 -and $register.state.user.level -eq 1) 'XP/nivel zerados'
Assert-True (@($register.state.incomes).Count -eq 0) 'nenhum ganho herdado'
Assert-True (@($register.state.expenses).Count -eq 0) 'nenhum gasto herdado'
Assert-True (@($register.state.goals).Count -eq 0) 'nenhuma meta herdada'
Assert-True ($register.state.quests.Count -eq 3) 'missoes diarias inicializadas'
Assert-True ($register.state.achievements.Count -ge 5) 'conquistas disponiveis'
Assert-True (@($register.state.shopTransactions).Count -eq 0) 'historico de compras vazio'

Write-Step "3. Onboarding (rendas, gastos e metas)"
$onboarding = Invoke-Api -Method POST -Path '/api/onboarding' -Token $token -Body @{
  incomes  = @(@{ title = 'Mesada'; amount = 100; type = 'fixo'; category = 'Mesada' })
  expenses = @(@{ title = 'Transporte'; amount = 40; type = 'fixo'; category = 'Transporte'; ruleCategory = 'necessidade' })
  goals    = @(@{ title = 'Fone novo'; targetAmount = 120; currentAmount = 20; type = 'fixa'; category = 'Eletronicos'; deadlineMonths = 3 })
}
Assert-True ($onboarding.state.user.onboardingCompleted) 'onboarding concluido no perfil'
Assert-True ($onboarding.state.incomes.Count -eq 1) 'ganho inicial criado'
Assert-True ($onboarding.state.expenses.Count -eq 1) 'gasto inicial criado'
Assert-True ($onboarding.state.goals.Count -eq 1) 'meta inicial criada'
Assert-True ($onboarding.state.goals[0].type -eq 'fixa') 'meta classificada como fixa'

$review = Invoke-Api -Method POST -Path '/api/onboarding' -Token $token -Body @{
  incomes  = @(
    @{ title = 'Mesada'; amount = 120; type = 'fixo'; category = 'Mesada' },
    @{ title = 'Bico'; amount = 30; type = 'variavel'; category = 'Trabalho / Bico' }
  )
  expenses = @(@{ title = 'Transporte'; amount = 40; type = 'fixo'; category = 'Transporte'; ruleCategory = 'necessidade' })
  goals    = @(@{ title = 'Fone novo'; targetAmount = 120; currentAmount = 20; type = 'variavel'; category = 'Eletronicos'; deadlineMonths = 3 })
}
Assert-True ($review.state.incomes.Count -eq 2) 'onboarding pode ser revisado e substitui os dados'
Assert-True ($review.state.goals[0].type -eq 'variavel') 'classificacao da meta editavel'

$emptyOnboardingStatus = $null
try {
  Invoke-Api -Method POST -Path '/api/onboarding' -Token $token -Body @{ incomes = @(); expenses = @(); goals = @() } | Out-Null
} catch {
  $emptyOnboardingStatus = Get-StatusCode $_
}
Assert-True ($emptyOnboardingStatus -eq 400) "onboarding vazio rejeitado com HTTP 400 (recebido: $emptyOnboardingStatus)"

Write-Step "4. Envio de resultado de quiz"
$answers = 101..105 | ForEach-Object {
  @{
    questionId          = $_
    questionText        = "Pergunta $_"
    selectedOptionIndex = 1
    selectedOptionText  = 'Opcao correta'
    correctOptionIndex  = 1
    correctOptionText   = 'Opcao correta'
    isCorrect           = $true
    explanation         = 'Explicacao de teste'
  }
}

$quiz = Invoke-Api -Method POST -Path '/api/quiz/results' -Token $token -Body @{
  categoryId         = 'poupanca'
  categoryTitle      = 'Poupanca e objetivos'
  score              = 5
  totalQuestions     = 5
  timeElapsedSeconds = 95
  answers            = $answers
}

Assert-True ($quiz.result.score -eq 5) 'resultado salvo com pontuacao 5/5'
Assert-True ($quiz.state.history.Count -eq 1) 'historico recebeu a nova rodada'
Assert-True ($quiz.state.user.moedinhas -gt 0) "saldo atualizado: $($quiz.state.user.moedinhas) MOEDINHAS"

Write-Step "5. Orcamento: novo ganho, novo gasto e deposito em meta"
$incomeTitle = "Ganho de teste $([guid]::NewGuid().ToString('N').Substring(0, 6))"
$withIncome = Invoke-Api -Method POST -Path '/api/incomes' -Token $token -Body @{
  title    = $incomeTitle
  amount   = 25
  type     = 'fixo'
  category = 'Outro'
}
$createdIncome = $withIncome.state.incomes | Where-Object { $_.title -eq $incomeTitle } | Select-Object -First 1
Assert-True ($null -ne $createdIncome) 'ganho criado'

$withoutIncome = Invoke-Api -Method DELETE -Path "/api/incomes/$($createdIncome.id)" -Token $token
$incomeStillThere = @($withoutIncome.state.incomes | Where-Object { $_.id -eq $createdIncome.id })
Assert-True ($incomeStillThere.Count -eq 0) 'ganho removido'

$expenseTitle = "Gasto de teste $([guid]::NewGuid().ToString('N').Substring(0, 6))"
$withExpense = Invoke-Api -Method POST -Path '/api/expenses' -Token $token -Body @{
  title        = $expenseTitle
  amount       = 10
  type         = 'variavel'
  category     = 'Outro'
  ruleCategory = 'desejo'
}
$createdExpense = $withExpense.state.expenses | Where-Object { $_.title -eq $expenseTitle } | Select-Object -First 1
Assert-True ($null -ne $createdExpense) 'gasto criado'

$withoutExpense = Invoke-Api -Method DELETE -Path "/api/expenses/$($createdExpense.id)" -Token $token
$expenseStillThere = @($withoutExpense.state.expenses | Where-Object { $_.id -eq $createdExpense.id })
Assert-True ($expenseStillThere.Count -eq 0) 'gasto removido'

$goal = $withExpense.state.goals[0]
$deposit = Invoke-Api -Method POST -Path "/api/goals/$($goal.id)/deposits" -Token $token -Body @{ amount = 5 }
$updatedGoal = $deposit.state.goals | Where-Object { $_.id -eq $goal.id } | Select-Object -First 1
Assert-True ($updatedGoal.currentAmount -ge $goal.currentAmount) 'deposito aplicado na meta'
$expectedCap = [Math]::Min($goal.targetAmount, $goal.currentAmount + 5)
Assert-True ($updatedGoal.currentAmount -eq $expectedCap) 'deposito limitado ao valor alvo da meta'

Write-Step "6. Lojinha: compra com debito e registro de transacao"
$beforeBalance = $deposit.state.user.moedinhas
$shopItem = $deposit.state.shopItems | Where-Object { $_.type -eq 'hint' } | Select-Object -First 1
Assert-True ($null -ne $shopItem) "produto generico disponivel ($($shopItem.name))"

$purchase = Invoke-Api -Method POST -Path "/api/shop/$($shopItem.id)/purchase" -Token $token
Assert-True ($purchase.state.user.moedinhas -eq ($beforeBalance - $shopItem.cost)) 'saldo debitado corretamente'
Assert-True ($purchase.state.shopTransactions.Count -eq 1) 'transacao registrada'
Assert-True ($purchase.state.shopTransactions[0].itemId -eq $shopItem.id) 'transacao aponta para o produto comprado'

Write-Step "6b. Uso da dica como consumivel no quiz"
$hintBefore = @($purchase.state.shopItems | Where-Object { $_.type -eq 'hint' })[0].ownedCount
$hintUse = Invoke-Api -Method POST -Path '/api/shop/hints/use' -Token $token
$hintAfter = @($hintUse.state.shopItems | Where-Object { $_.type -eq 'hint' })[0].ownedCount
Assert-True ($hintBefore -eq 1) 'dica comprada entrou no inventario'
Assert-True ($hintAfter -eq ($hintBefore - 1)) 'dica consumida do inventario'
Assert-True ($hintUse.message -match 'Dica usada') 'mensagem de uso da dica retornada'

$noHintStatus = $null
try {
  Invoke-Api -Method POST -Path '/api/shop/hints/use' -Token $token | Out-Null
} catch {
  $noHintStatus = Get-StatusCode $_
}
Assert-True ($noHintStatus -eq 400) "usar dica sem estoque rejeitado com HTTP 400 (recebido: $noHintStatus)"

Write-Step "7. Validacoes de entrada"
$invalidStatus = $null
try {
  Invoke-Api -Method POST -Path '/api/incomes' -Token $token -Body @{ title = 'x'; amount = -5; type = 'fixo'; category = 'Outro' } | Out-Null
} catch {
  $invalidStatus = Get-StatusCode $_
}
Assert-True ($invalidStatus -eq 400) "valor invalido rejeitado com HTTP 400 (recebido: $invalidStatus)"

$unauthorizedStatus = $null
try {
  Invoke-Api -Method GET -Path '/api/state' | Out-Null
} catch {
  $unauthorizedStatus = Get-StatusCode $_
}
Assert-True ($unauthorizedStatus -eq 401) "acesso sem token bloqueado com HTTP 401 (recebido: $unauthorizedStatus)"

$stateBefore = Invoke-Api -Method GET -Path '/api/state' -Token $token
$invalidGoalStatus = $null
try {
  Invoke-Api -Method POST -Path '/api/goals' -Token $token -Body @{ title = 'x'; targetAmount = 50; currentAmount = 0; category = 'Outro'; type = 'fixa'; deadlineMonths = 3 } | Out-Null
} catch {
  $invalidGoalStatus = Get-StatusCode $_
}
Assert-True ($invalidGoalStatus -eq 400) "meta com nome invalido rejeitada com HTTP 400 (recebido: $invalidGoalStatus)"

$stateAfter = Invoke-Api -Method GET -Path '/api/state' -Token $token
Assert-True ($stateAfter.state.goals.Count -eq $stateBefore.state.goals.Count) 'meta invalida nao foi criada'

$duplicateStatus = $null
try {
  Invoke-Api -Method POST -Path '/api/auth/register' -Body @{
    name     = 'Conta Smoke Test'
    email    = $email
    age      = 13
    password = 'senha123'
  } | Out-Null
} catch {
  $duplicateStatus = Get-StatusCode $_
}
Assert-True ($duplicateStatus -eq 409) "email duplicado rejeitado com HTTP 409 (recebido: $duplicateStatus)"

Write-Step "8. Gamificacao: resgate de missao"
$quest = $quiz.state.quests | Where-Object { -not $_.claimed -and $_.progress -ge $_.total } | Select-Object -First 1
if ($null -ne $quest) {
  $claimed = Invoke-Api -Method POST -Path "/api/quests/$($quest.id)/claim" -Token $token
  $claimedQuest = $claimed.state.quests | Where-Object { $_.id -eq $quest.id } | Select-Object -First 1
  Assert-True ($claimedQuest.claimed) "missao '$($quest.title)' resgatada"
} else {
  Write-Host "  [info] nenhuma missao pronta para resgate neste perfil" -ForegroundColor Yellow
}

Write-Step "9. Frontend publicado e proxy /api"
$page = Invoke-WebRequest -Uri "$WebBase/" -UseBasicParsing
Assert-True ($page.StatusCode -eq 200) 'index.html servido pelo nginx'
Assert-True ($page.Content -match 'Moedinha') 'app React carregada'

$proxied = Invoke-RestMethod -Uri "$WebBase/api/state" -Headers @{ Authorization = "Bearer $token" }
Assert-True ($proxied.state.user.email -eq $email) 'proxy /api do nginx encaminha para o backend'

Write-Step "10. Logout invalida a sessao"
Invoke-Api -Method POST -Path '/api/auth/logout' -Token $token | Out-Null
$afterLogout = $null
try {
  Invoke-Api -Method GET -Path '/api/state' -Token $token | Out-Null
} catch {
  $afterLogout = Get-StatusCode $_
}
Assert-True ($afterLogout -eq 401) 'token descartado apos logout'

Write-Host ""
if ($script:failures -eq 0) {
  Write-Host "TODOS OS CHECKS PASSARAM" -ForegroundColor Green
  exit 0
}

Write-Host "$($script:failures) check(s) falharam" -ForegroundColor Red
exit 1
