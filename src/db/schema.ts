export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  age INTEGER NOT NULL DEFAULT 12,
  password_hash TEXT NOT NULL,
  moedinhas INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  hearts INTEGER NOT NULL DEFAULT 5,
  max_hearts INTEGER NOT NULL DEFAULT 5,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_freeze INTEGER NOT NULL DEFAULT 0,
  last_score INTEGER,
  last_score_total INTEGER,
  last_score_category_title TEXT,
  -- Marca se a pessoa já respondeu ao formulário do primeiro acesso.
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  -- Guarda o que ela respondeu, para poder revisar e editar depois.
  onboarding JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL,
  category_title TEXT NOT NULL,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  time_elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  moedinhas_earned INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS incomes (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  type TEXT NOT NULL,
  category TEXT NOT NULL,
  rule_category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_amount NUMERIC(12,2) NOT NULL,
  current_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  -- "fixa" (guarda todo mês) ou "variavel" (guarda quando sobra).
  goal_type TEXT NOT NULL DEFAULT 'variavel',
  deadline_months INTEGER NOT NULL DEFAULT 3,
  icon TEXT NOT NULL DEFAULT 'target',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_quests (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quest_id TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  claimed BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, quest_id)
);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  progress INTEGER NOT NULL DEFAULT 0,
  unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  claimed BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE IF NOT EXISTS user_items (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, item_id)
);

-- Histórico de compras da lojinha: qual produto, custo e saldo restante.
CREATE TABLE IF NOT EXISTS shop_transactions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  benefit TEXT NOT NULL,
  cost INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Anota ajustes de banco que devem rodar apenas uma vez.
CREATE TABLE IF NOT EXISTS migrations (
  id TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS quiz_results_user_idx ON quiz_results (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS incomes_user_idx ON incomes (user_id);
CREATE INDEX IF NOT EXISTS expenses_user_idx ON expenses (user_id);
CREATE INDEX IF NOT EXISTS goals_user_idx ON goals (user_id);
CREATE INDEX IF NOT EXISTS shop_transactions_user_idx ON shop_transactions (user_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Migrações idempotentes para bancos criados antes desta versão
-- ---------------------------------------------------------------------------
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding JSONB;
ALTER TABLE goals ADD COLUMN IF NOT EXISTS goal_type TEXT NOT NULL DEFAULT 'variavel';

-- Remove perfis fictícios criados por versões anteriores (demo + liga) e a coluna de flag
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'is_demo'
  ) THEN
    DELETE FROM users WHERE is_demo = TRUE;
    ALTER TABLE users DROP COLUMN is_demo;
  END IF;
END $$;

DELETE FROM users WHERE lower(email) IN (
  'lia@email.com',
  'sofia@moedinha.app',
  'pedro@moedinha.app',
  'theo@moedinha.app',
  'bia@moedinha.app',
  'enzo@moedinha.app',
  'alice@moedinha.app'
);

-- Limpeza única do orçamento de exemplo herdado por contas criadas na versão anterior.
-- Perfis que nunca concluíram o onboarding passam a começar com orçamento vazio.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM migrations WHERE id = 'purge-inherited-example-budget') THEN
    DELETE FROM incomes WHERE user_id IN (SELECT id FROM users WHERE onboarding_completed = FALSE);
    DELETE FROM expenses WHERE user_id IN (SELECT id FROM users WHERE onboarding_completed = FALSE);
    DELETE FROM goals WHERE user_id IN (SELECT id FROM users WHERE onboarding_completed = FALSE);
    INSERT INTO migrations (id) VALUES ('purge-inherited-example-budget');
  END IF;
END $$;
`;
