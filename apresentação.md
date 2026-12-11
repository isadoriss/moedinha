# Apresentação oral — Moedinha

**Tempo alvo:** até 5 minutos.
**Volume do roteiro:** ~700 palavras faladas (ritmo normal em português, cerca de 150 palavras por minuto).
**Como usar:** as marcações de tempo indicam onde você deve estar. Se o cronômetro apertar, corte os blocos de *Resultados* e *Conclusão* pela metade — são os únicos que não derrubam o raciocínio da banca.

---

## 1. Contextualização (0:00 – 0:30)

O projeto que eu vou apresentar se chama Moedinha.

Ele é um aplicativo de educação financeira para crianças e adolescentes.

A ideia nasceu de uma observação simples: a gente aprende a lidar com dinheiro errando, e quase nunca na escola.

A escola ensina porcentagem e juros, mas não ensina a diferença entre precisar e querer.

## 2. Problema (0:30 – 0:50)

O problema é esse: conteúdo de educação financeira costuma ser chato, distante e feito para adulto.

Com um público jovem, de atenção curta, o resultado é previsível: ninguém lê.

E quando o assunto é dinheiro, errar na vida real custa caro.

## 3. Objetivo (0:50 – 1:10)

O objetivo foi criar um ambiente seguro e lúdico, onde o jovem aprende fazendo.

Sem dinheiro de verdade. Sem cartão. Sem risco.

E com retorno imediato: ele responde, entende o porquê e é recompensado.

## 4. Solução proposta (1:10 – 1:35)

A solução é o Moedinha, em quatro frentes.

Quizzes curtos, de cinco perguntas, sobre mesada, metas, consumo e planejamento.

Aulas de teoria com a regra 50-30-20 e juros compostos.

Gamificação: o usuário ganha $MOEDINHAS, sobe de nível e cumpre missões diárias.

E um orçamento pessoal de verdade, com ganhos, gastos e metas.

Tudo conduzido por dois mascotes: o Moedito pergunta e o Malotinho explica.

## 5. Tecnologias e arquitetura (1:35 – 2:05)

No front, React 19 com Vite, TypeScript e Tailwind.

No servidor, Fastify 5 em TypeScript. E o banco é PostgreSQL 16.

A arquitetura é separada em camadas: a rota só recebe HTTP, a regra de negócio fica no serviço, e o acesso a dados no pool de conexões.

Essa separação foi intencional: saldo, XP, nível, missão e conquista são calculados no servidor, nunca na tela.

A infraestrutura é um docker-compose com três serviços: banco, API e nginx servindo o build do front com proxy para a API.

## 6. Principais funcionalidades (2:05 – 2:30)

O fluxo começa no cadastro, e cada conta nasce zerada.

Depois vem o onboarding, que coleta rendas, gastos e metas, e monta o orçamento.

No quiz, a pessoa responde, recebe feedback por questão e vê pontuação, tempo e moedas ganhas.

Existe histórico de rodadas, ranking entre usuários reais, lojinha com dicas e vidas extras, e mochila com os itens.

Na aba de orçamento tem gráficos, um termômetro da regra 50-30-20 e depósito dentro das metas.

## 7. Decisões técnicas e tradeoffs (2:30 – 3:05)

Primeira: manter o conteúdo dos quizzes no front. Ganhei velocidade de edição, perdi validação no servidor. O backend valida faixa e coerência, mas confia no total enviado.

Segunda: token de sessão no banco, em vez de JWT. É fácil revogar no logout, custa uma consulta por requisição. Para o escopo, valeu.

Terceira: senha com scrypt e salt, comparação em tempo constante, sem biblioteca externa.

Quarta: toda operação que mexe em saldo roda em transação, com bloqueio de linha. Preferi consistência a performance bruta.

Quinta: cada ação devolve o estado completo do usuário. Simplifica o front, mas trafega mais dados.

## 8. Dificuldades encontradas (3:05 – 3:30)

A maior foi o ambiente. O nginx resolvia o nome do backend só ao iniciar, e se a API não estivesse pronta, o site entrava em loop de restart.

Resolvi com healthcheck no compose e resolução de DNS a cada requisição.

A segunda foi herança de dados: a versão inicial tinha perfis fictícios, e precisei de migrações idempotentes para limpar sem quebrar bancos existentes.

A terceira foi responsividade: o quiz tinha altura fixa e quebrava no celular.

## 9. Resultados (3:30 – 3:55)

O resultado é um sistema completo: 22 rotas, sendo 21 de API mais o healthcheck, 15 arquivos no servidor e 23 no front, cerca de 8 mil linhas de TypeScript.

O conteúdo tem quatro temas de quiz, vinte perguntas, quatro aulas, três missões, cinco conquistas e dois itens de loja.

E existe um teste ponta a ponta em PowerShell que cria uma conta descartável e valida o fluxo inteiro.

## 10. Limitações (3:55 – 4:25)

O que ficou de fora foi escolha, não esquecimento.

Não há job agendado renovando missões e streak, nem recuperação de senha.

Não há testes unitários, só o teste de integração do fluxo principal.

Não há observabilidade avançada, e o token não expira automaticamente.

## 11. Conclusão (4:25 – 4:50)

Para fechar: o Moedinha mostra que dá para ensinar educação financeira com tecnologia simples, desde que a regra de negócio esteja no lugar certo.

O jovem aprende, se diverte e sai sabendo montar um orçamento.

Obrigado. Estou à disposição para as perguntas.

---

# Perguntas prováveis da banca

## 1. Por que React com Fastify e não uma stack só, como Next.js?

Porque o projeto é uma SPA com autenticação por token. O front é servido como arquivo estático pelo nginx e conversa com uma API separada.

Isso deixa as duas partes independentes: dá para trocar o front sem tocar na API, e o deploy do site não depende do processo do servidor.

O custo é manter dois projetos e dois `package.json`.

## 2. Por que a regra de negócio está no servidor e não no front?

Porque saldo, XP, nível, missões e conquistas são dados do usuário. Se fossem calculados no navegador, qualquer pessoa alteraria o valor pelo console.

No código, todas essas contas ficam em [`services`](server/src/services/gamification.ts:1) e o front só reflete o estado que a API devolve.

## 3. Como vocês impedem que um usuário ganhe moedinhas infinitas?

Com validação no servidor: a categoria precisa existir, o total de perguntas tem que ser inteiro entre 1 e 20, o score tem que estar entre zero e o total, e a lista de respostas precisa ter exatamente o tamanho do total.

A recompensa é recalculada no backend, nunca recebida pronta: dez moedinhas por acerto mais um bônus fixo de vinte.

## 4. Mas o servidor não confia no score enviado pelo cliente? Isso não é uma falha?

É uma limitação real e conhecida.

As perguntas e o gabarito ficam no front, em [`src/data/quizzes.ts`](src/data/quizzes.ts:1). Para o servidor conferir de verdade, ele precisaria guardar o gabarito e receber só as alternativas escolhidas.

Essa foi a decisão de escopo do MVP. Está documentada como próximo passo.

## 5. Como vocês garantem que o saldo não fique inconsistente em compras simultâneas?

Toda operação que mexe em saldo roda dentro de uma transação, com bloqueio de linha usando `SELECT FOR UPDATE`.

O fluxo é: abre transação, lê o saldo travado, valida, grava o novo saldo, registra a transação de compra e confirma.

Se algo falhar no meio, o `ROLLBACK` desfaz tudo.

## 6. Como as senhas são armazenadas?

Com scrypt e salt aleatório de dezesseis bytes, usando só o módulo `crypto` do Node.

A comparação é feita em tempo constante, com `timingSafeEqual`, para evitar ataque de temporização.

O hash nunca sai do servidor.

## 7. Como funciona o login? Vocês usam JWT?

Não. O login gera um token aleatório de 24 bytes, salva na tabela de sessões e devolve para o cliente.

O cliente envia esse token no cabeçalho `Authorization: Bearer`.

A vantagem é que o logout realmente invalida, porque apaga a linha do banco. A desvantagem é uma consulta ao banco por requisição autenticada.

## 8. Como funciona a gamificação?

O catálogo de missões, conquistas e produtos fica no servidor, em [`server/src/data/catalog.ts`](server/src/data/catalog.ts:1).

O progresso de cada usuário fica no banco, em tabelas próprias.

Depois de cada ação relevante, uma função recalcula o progresso das conquistas a partir dos dados reais: quantos quizzes fez, quantas aulas leu, quanto saldo tem.

Assim o progresso nunca fica "preso" por um contador que não foi atualizado.

## 9. Como o orçamento se conecta com o conteúdo ensinado?

O onboarding coleta rendas, gastos e metas. Cada gasto é classificado como necessidade ou desejo.

A partir disso a tela calcula a regra 50-30-20 e mostra um termômetro: quanto da renda está em cada faixa.

Ou seja, o conceito que aparece na aula é o mesmo usado na ferramenta.

## 10. Como funciona o deploy e por que o nginx está no meio?

São três containers: PostgreSQL, API e nginx.

O nginx serve os arquivos estáticos do front e faz proxy de `/api` para o backend. Na prática, o navegador fala com uma origem só, o que elimina problema de CORS em produção.

Ele também tem fallback para `index.html`, então rotas do front não dão 404, além de gzip e cache para os assets.

## 11. Qual foi o bug de infraestrutura mais chato?

O nginx resolve o nome do backend apenas quando inicia. Se a API ainda não subia, o site quebrava.

Resolvi com duas medidas: healthcheck no compose, para o site só subir depois que a API responde, e `resolver` do DNS interno do Docker no nginx, para resolver o nome a cada requisição.

## 12. Vocês têm testes?

Tem um teste de integração ponta a ponta, em [`scripts/smoke-test.ps1`](scripts/smoke-test.ps1:1).

Ele cria uma conta descartável e valida healthcheck, cadastro, onboarding, quiz, CRUD de orçamento, depósito em meta, compra na loja, erros 400/401/409, resgate de missão e logout.

Testes unitários não existem. É uma limitação reconhecida.

## 13. Como isso escalaria para muitos usuários?

Hoje é uma instância só de API, com pool de dez conexões.

Para escalar, o primeiro passo seria rodar mais instâncias atrás de um load balancer, já que a sessão está no banco e não em memória.

Depois viria cache para ranking e catálogo, paginação no histórico, e índices mais específicos para o ranking, que hoje ordena por saldo.

## 14. E a segurança, tratando-se de crianças?

O app não movimenta dinheiro real e não pede dados de cartão, conta ou Pix. Isso está avisado dentro do próprio site.

Os dados coletados são mínimos: nome, email, idade e senha com hash.

Como pontos de melhoria: o CORS aceita qualquer origem por padrão, o token não expira e não existe limite de tentativas de login.

## 15. O que vocês fariam diferente se recomeçassem?

Duas coisas.

Primeiro, levar o gabarito para o servidor desde o início, para validar a pontuação de verdade.

Segundo, criar testes automatizados junto com as funcionalidades, e não só o teste de fluxo no final.

O resto da arquitetura eu manteria: camadas separadas, regra de negócio no backend e deploy com Docker.

---

## Observações de transparência

Pontos em que o repositório não fornece informação suficiente, e que devem ser evitados na fala:

- **Histórico de desenvolvimento:** a pasta do projeto não é um repositório Git, então não há histórico de commits, autoria ou cronologia. Se a banca perguntar como foi a divisão de tarefas, responda com base no que o grupo viveu, não no repositório.
- **Números de motivação do problema:** não há pesquisa, questionário ou dado estatístico no repositório. Se quiser citar dados de educação financeira no Brasil, use fonte externa e cite.
- **Métricas de uso:** não há analytics, telemetria ou registro de usuários reais. Os resultados apresentados são de funcionalidade e escopo, não de adoção.
- **`@google/genai` no `package.json`:** a dependência está declarada e o `metadata.json` cita uma capacidade de servidor Gemini, mas nenhum código a utiliza. Não afirme que existe recurso de IA no produto.
