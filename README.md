# Moedinha — MVP funcional

Aplicação de educação financeira gamificada para crianças e adolescentes, agora com **frontend React consumindo uma API real (Fastify + PostgreSQL)**, banco de dados, autenticação, persistência de progresso e layout responsivo.

---

## 1. Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | React 19 + Vite + TypeScript + Tailwind CSS 4 |
| Backend | Fastify 5 (TypeScript executado via `tsx`) |
| Banco | PostgreSQL 16 |
| Infra | docker-compose (db + API + nginx servindo o build do frontend) |

Camadas do backend: `routes` (HTTP) → `services` (regras de negócio) → `db/pool` (acesso a dados). Nenhuma regra de negócio no frontend: saldo, XP, nível, missões, conquistas e recompensas são calculados no servidor.

---

## 2. Estrutura

```
.
├── docker-compose.yml          # db + backend + frontend
├── Dockerfile                  # build do frontend + nginx
├── docker/nginx.conf           # proxy /api -> backend
├── server/                     # API Fastify
│   ├── Dockerfile
│   └── src/
│       ├── index.ts            # bootstrap (migrate + rotas)
│       ├── config.ts
│       ├── db/                 # pool, schema, transações
│       ├── data/catalog.ts     # missões, conquistas e produtos da lojinha
│       ├── lib/                # hash de senha, sessão, erros HTTP
│       ├── routes/             # endpoints HTTP
│       ├── services/           # auth, state, quiz, budget, gamificação
│       └── types.ts
├── scripts/smoke-test.ps1      # teste ponta a ponta do fluxo principal
└── src/                        # SPA React
    ├── lib/api.ts              # cliente HTTP tipado (token + erros)
    ├── context/AppContext.tsx  # estado global sincronizado com a API
    ├── views/                  # telas
    └── data/                   # conteúdo dos quizzes e aulas (conteúdo estático)
```

> O conteúdo educacional (perguntas dos quizzes e aulas teóricas) permanece no frontend como catálogo estático. Todo o **estado do usuário** (perfil, histórico, orçamento, missões, conquistas, loja, ranking) vem do banco.

---

## 3. Subir o ambiente com Docker (recomendado)

Pré-requisitos: Docker Desktop em execução.

```bash
# 1. (opcional) copiar variáveis de ambiente
cp .env.example .env

# 2. subir banco + API + frontend
docker compose up -d --build

# 3. acompanhar os logs (opcional)
docker compose logs -f backend
```

Se o seu Docker estiver com o builder `bake` bloqueado por política local, use o caminho alternativo:

```bash
docker build -t moedinha-backend ./server
docker build -t moedinha-frontend .
docker compose up -d --no-build
```

Atenção à ordem de inicialização: o container do site só sobe depois que a API passa no healthcheck e o nginx resolve o nome `backend` a cada requisição. Assim ele não entra em loop de restart quando a API demora alguns segundos para iniciar.

Serviços e portas (configuráveis no `.env`):

| Serviço | URL |
| --- | --- |
| Aplicação (frontend) | http://localhost:8080 |
| API (direta) | http://localhost:4000 |
| Healthcheck da API | http://localhost:4000/health |
| PostgreSQL | localhost:5432 |

Na primeira execução a API **cria o schema automaticamente**. O ambiente inicia **vazio**: não há contas de teste, usuários fictícios ou dados de demonstração. Todo o conteúdo financeiro nasce do cadastro e do onboarding de cada usuário.

Para zerar tudo e recomeçar:

```bash
docker compose down -v      # remove containers + volume do banco
docker compose up -d --build
```

### Primeiro acesso

1. Clique em **Criar perfil** e informe nome, email, idade e senha.
2. A conta é criada com saldo, XP, nível, ganhos, gastos e metas **zerados**.
3. O formulário de **onboarding** abre automaticamente para coletar rendas, gastos e metas iniciais (cada meta pode ser classificada como fixa ou variável).
4. Ao salvar, o orçamento é inicializado com esses dados — que continuam editáveis na aba **Orçamento**. Se preferir, use “Preencher depois”: o orçamento ficará vazio até você concluir o cadastro inicial.

---

## 4. Rodar sem Docker (desenvolvimento)

Pré-requisitos: Node.js 20+ e um PostgreSQL acessível.

```bash
# banco apenas via docker
docker compose up -d db

# dependências
npm install
npm run api:install

# terminal 1 — API (http://localhost:4000)
npm run api:dev

# terminal 2 — frontend (http://localhost:3000, proxy /api -> :4000)
npm run dev
```

Variáveis usadas pela API fora do compose: `DATABASE_URL`, `PORT`, `CORS_ORIGIN` (veja [`.env.example`](.env.example:1)).

---

## 5. Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | `moedinha` | credenciais do banco |
| `POSTGRES_PORT` | `5432` | porta publicada do Postgres |
| `API_PORT` | `4000` | porta publicada da API |
| `WEB_PORT` | `8080` | porta publicada do frontend |
| `DATABASE_URL` | `postgres://moedinha:moedinha@localhost:5432/moedinha` | conexão usada pela API em dev |
| `CORS_ORIGIN` | `*` | origens permitidas (`*` ou lista separada por vírgula) |
| `VITE_API_URL` | vazio | vazio = mesma origem (proxy `/api`); preencha só se a API estiver em outro host |

---

## 6. API

Autenticação por token de sessão: `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/health` | healthcheck |
| POST | `/api/auth/register` | cria perfil zerado (`name`, `email`, `age`, `password`) → `token` + `state` |
| POST | `/api/auth/login` | login (`email`, `password`) → `token` + `state` |
| POST | `/api/auth/logout` | invalida a sessão |
| GET | `/api/state` | estado completo (perfil, histórico, missões, conquistas, loja, compras, ranking, orçamento) |
| POST | `/api/onboarding` | salva rendas/gastos/metas iniciais e inicializa o orçamento (reexecutável para revisão) |
| PATCH | `/api/user` | atualiza nome/email/idade |
| POST | `/api/quiz/results` | salva rodada, aplica recompensas, atualiza histórico/missões/conquistas |
| POST | `/api/lessons/:lessonId/read` | marca aula lida (missão de teoria) |
| POST | `/api/quests/:questId/claim` | resgata missão concluída |
| POST | `/api/achievements/:achievementId/claim` | resgata conquista desbloqueada |
| POST | `/api/shop/:itemId/purchase` | compra produto genérico (dica ou vida extra), debita o saldo e registra a transação |
| POST | `/api/shop/hints/use` | consome 1 dica do inventário (usada no quiz para eliminar uma alternativa errada) |
| POST | `/api/shop/hearts/refill` | recarrega vidas (35 $MOEDINHAS) |
| POST/DELETE | `/api/incomes` · `/api/incomes/:id` | ganhos |
| POST/DELETE | `/api/expenses` · `/api/expenses/:id` | gastos |
| POST/DELETE | `/api/goals` · `/api/goals/:id` | metas (campo `type`: `fixa` ou `variavel`) |
| POST | `/api/goals/:id/deposits` | depósito em uma meta |
| POST | `/api/budget/reset` | limpa ganhos, gastos e metas e volta o onboarding para pendente |

Erros retornam `{ "error": { "code": "...", "message": "..." } }` com status HTTP adequado (400, 401, 404, 409, 500). Todas as entradas são validadas no servidor (valores positivos, e-mail válido, senha mínima, score coerente com o total de perguntas, recompensa recalculada no backend).

---

## 7. Validar o fluxo completo

### Teste automatizado (API + proxy + registro/login)

Com o ambiente no ar:

```bash
powershell -ExecutionPolicy Bypass -File scripts/smoke-test.ps1
```

O script cria uma conta real descartável e valida: healthcheck, cadastro com dados financeiros zerados, onboarding (inclusive revisão e rejeição de payload vazio), envio de quiz (com atualização de saldo e histórico), CRUD de ganhos/gastos, depósito em meta, compra na lojinha com débito e registro de transação, validações (400/401/409), resgate de missão, entrega do frontend pelo nginx e o proxy `/api`, e logout.

### Roteiro manual no navegador (http://localhost:8080)

1. **Cadastro**: crie seu perfil em “Criar perfil”.
2. **Onboarding**: informe rendas, gastos e metas (fixa/variável) e salve para inicializar o orçamento.
3. **Home**: confira saudação, atalhos e estados vazios coerentes com a conta nova.
4. **Quiz**: abra um tema, use uma dica (se tiver) para eliminar uma alternativa errada, responda as 5 perguntas, veja o feedback por questão e finalize.
5. **Resultado**: pontuação, tempo, $MOEDINHAS ganhas e revisão pergunta a pergunta.
6. **Histórico**: a rodada recém-concluída aparece no topo; clique para jogar o mesmo tema de novo.
7. **Missões & Liga**: resgate uma missão concluída, confira sua posição no ranking, compre uma dica ou vida extra (com confirmação e registro da compra) e recarregue vidas. As dicas compradas ficam na mochila e podem ser usadas nos quizzes.
8. **Aprender**: selecione uma aula (marca a missão de teoria) e dispare o quiz do tema.
9. **Orçamento**: revise o que veio do onboarding, adicione novos ganhos/gastos/metas e veja os gráficos e o termômetro 50-30-20 reagirem; use “Limpar orçamento” para recomeçar do zero.
10. **Perfil**: no menu do avatar, saia da conta e entre novamente — os dados persistem no banco.

---

## 8. Responsividade

Telas revisadas em mobile (320–430 px), tablet (768 px) e desktop (≥1024 px):

- **Layout geral**: `min-h-dvh` em vez de altura fixa, footer só nas telas de conteúdo e quiz/apresentação sem rolagem dupla.
- **Quiz**: removidas as alturas fixas (`100dvh - X`); a pergunta/alternativas ocupam o espaço disponível com rolagem interna e os botões de ação ficam sempre visíveis.
- **Login**: card centralizado com rolagem natural, campos reorganizados em duas colunas só a partir de `sm` e mensagens de erro/loading claras.
- **Navegação**: subnav mobile com rolagem horizontal e itens `shrink-0`; badges do topo com quebra controlada (streak oculto em telas muito estreitas) e dropdown do perfil alinhado à direita.
- **Abas**: Missões/Liga/Conquistas/Lojinha e Gráficos/Ganhos/Gastos/Metas passam a grid de 2 colunas no mobile e 4 no desktop, evitando overflow horizontal.
- **Cards e listas**: `min-w-0` + `truncate` em títulos, valores monetários com `whitespace-nowrap` e `shrink-0`, cabeçalhos com `flex-wrap` para não empurrar botões.
- **Modais** (ganho, gasto, meta, depósito): largura máxima de 384 px, `max-h-[calc(100dvh-1.5rem)]` com rolagem interna e padding reduzido no mobile.
- **Métricas do resultado**: tipografia e espaçamentos reduzidos no mobile para caber em 3 colunas sem quebrar.

Validação: DevTools → modo responsivo nas larguras 320, 360, 390 (mobile), 768 (tablet), 1024 e 1440 (desktop), verificando ausência de scroll horizontal em todas as telas e modais.

---

## 9. Scripts úteis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | frontend em dev (proxy `/api`) |
| `npm run build` | build de produção do frontend |
| `npm run lint` | typecheck do frontend |
| `npm run api:install` | instala dependências da API |
| `npm run api:dev` | API em modo watch |
| `npm run api:typecheck` | typecheck da API |
| `docker compose up -d --build` | ambiente completo |

---

## 10. Escopo do MVP

Entregue: autenticação real, persistência em PostgreSQL, onboarding inicial que inicializa o orçamento a partir dos dados do usuário, fluxo de quiz com recompensas, histórico, missões, conquistas, lojinha com produtos genéricos (dicas e vidas extras) e registro de transações, ranking entre usuários reais, orçamento pessoal (ganhos/gastos/metas com gráficos), validações e tratamento de erros, layout responsivo e documentação de execução.

Fora do escopo (deliberadamente, para manter o MVP simples e estável): renovação automática diária de missões/streak por job agendado, recuperação de senha, edição completa de perfil em tela dedicada, testes unitários e observabilidade avançada.
