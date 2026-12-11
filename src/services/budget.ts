import type { PoolClient } from 'pg';
import { query, withTransaction } from '../db/pool.js';
import { badRequest, notFound, assert } from '../lib/errors.js';
import { createId } from '../lib/auth.js';
import { refreshAchievements } from './gamification.js';
import type {
  OnboardingData,
  OnboardingExpense,
  OnboardingGoal,
  OnboardingIncome,
} from '../types.js';

interface IncomeInput {
  title?: string;
  amount?: number | string;
  type?: string;
  category?: string;
}

interface ExpenseInput extends IncomeInput {
  ruleCategory?: string;
}

interface GoalInput {
  title?: string;
  targetAmount?: number | string;
  currentAmount?: number | string;
  category?: string;
  type?: string;
  deadlineMonths?: number | string;
  icon?: string;
}

// Limite de itens por lista no formulário inicial, para evitar abusos.
const MAX_ONBOARDING_ITEMS = 30;

// Converte o que veio do formulário em número, aceitando vírgula como decimal.
const parseAmount = (value: unknown): number => {
  const parsed = typeof value === 'string' ? Number(value.replace(',', '.')) : Number(value);
  return parsed;
};

// Adiciona um novo ganho ao orçamento e dá um pequeno bônus de XP.
export async function addIncome(userId: number, payload: IncomeInput) {
  const title = payload.title?.trim();
  const amount = parseAmount(payload.amount);
  const type = payload.type === 'fixo' ? 'fixo' : 'variavel';
  const category = payload.category?.trim() || 'Outro';

  assert(title && title.length >= 2, badRequest('Informe uma descrição com pelo menos 2 letras.'));
  assert(Number.isFinite(amount) && amount > 0, badRequest('Informe um valor maior que zero.'));

  const id = createId('inc');

  return withTransaction(async (client) => {
    await client.query(
      'INSERT INTO incomes (id, user_id, title, amount, type, category) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, userId, title, amount, type, category]
    );
    await client.query('UPDATE users SET xp = xp + 10 WHERE id = $1', [userId]);
    await refreshAchievements(client, userId);
  });
}

// Apaga um ganho do próprio usuário (ninguém apaga o ganho de outra pessoa).
export async function deleteIncome(userId: number, incomeId: string) {
  const result = await query('DELETE FROM incomes WHERE id = $1 AND user_id = $2', [
    incomeId,
    userId,
  ]);
  assert(result.rowCount && result.rowCount > 0, notFound('Ganho não encontrado.'));
}

// Adiciona um gasto, separando entre necessidade e desejo, e dá XP.
export async function addExpense(userId: number, payload: ExpenseInput) {
  const title = payload.title?.trim();
  const amount = parseAmount(payload.amount);
  const type = payload.type === 'fixo' ? 'fixo' : 'variavel';
  const category = payload.category?.trim() || 'Outro';
  const ruleCategory = payload.ruleCategory === 'necessidade' ? 'necessidade' : 'desejo';

  assert(title && title.length >= 2, badRequest('Informe uma descrição com pelo menos 2 letras.'));
  assert(Number.isFinite(amount) && amount > 0, badRequest('Informe um valor maior que zero.'));

  const id = createId('exp');

  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO expenses (id, user_id, title, amount, type, category, rule_category)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, userId, title, amount, type, category, ruleCategory]
    );
    await client.query('UPDATE users SET xp = xp + 10 WHERE id = $1', [userId]);
    await refreshAchievements(client, userId);
  });
}

// Apaga um gasto do próprio usuário.
export async function deleteExpense(userId: number, expenseId: string) {
  const result = await query('DELETE FROM expenses WHERE id = $1 AND user_id = $2', [
    expenseId,
    userId,
  ]);
  assert(result.rowCount && result.rowCount > 0, notFound('Gasto não encontrado.'));
}

// Cadastra uma meta, registrando se ela é fixa ou variável, e dá XP.
export async function addGoal(userId: number, payload: GoalInput) {
  const title = payload.title?.trim();
  const targetAmount = parseAmount(payload.targetAmount);
  const currentAmount = Math.max(0, parseAmount(payload.currentAmount ?? 0) || 0);
  const category = payload.category?.trim() || 'Outro';
  const goalType = payload.type === 'fixa' ? 'fixa' : 'variavel';
  const deadlineMonths = Math.min(120, Math.max(1, Math.round(Number(payload.deadlineMonths) || 3)));
  const icon = payload.icon?.trim() || 'target';

  assert(title && title.length >= 2, badRequest('Informe o nome da meta.'));
  assert(
    Number.isFinite(targetAmount) && targetAmount > 0,
    badRequest('Informe um valor alvo maior que zero.')
  );
  assert(
    currentAmount < targetAmount,
    badRequest('O valor já guardado precisa ser menor que o valor alvo da meta.')
  );

  const id = createId('goal');

  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO goals (id, user_id, title, target_amount, current_amount, category, goal_type, deadline_months, icon)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        userId,
        title,
        targetAmount,
        currentAmount,
        category,
        goalType,
        deadlineMonths,
        icon,
      ]
    );
    await client.query(
      `UPDATE users
          SET xp = xp + 25, moedinhas = moedinhas + 15, level = FLOOR((xp + 25) / 150) + 1
        WHERE id = $1`,
      [userId]
    );
    await refreshAchievements(client, userId);
  });
}

// Guarda um valor dentro de uma meta. O valor nunca passa do alvo da meta.
export async function depositToGoal(userId: number, goalId: string, rawAmount: unknown) {
  const amount = parseAmount(rawAmount);
  assert(Number.isFinite(amount) && amount > 0, badRequest('Digite um valor válido maior que zero.'));

  return withTransaction(async (client) => {
    const current = await client.query<{
      id: string;
      target_amount: string;
      current_amount: string;
    }>(
      'SELECT id, target_amount, current_amount FROM goals WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [goalId, userId]
    );
    const goal = current.rows[0];
    assert(goal, notFound('Meta não encontrada.'));

    const target = Number(goal.target_amount);
    const previous = Number(goal.current_amount);
    const next = Math.min(target, previous + amount);
    const completedNow = previous < target && next >= target;

    await client.query('UPDATE goals SET current_amount = $3 WHERE id = $1 AND user_id = $2', [
      goalId,
      userId,
      next,
    ]);

    if (completedNow) {
      await client.query(
        `UPDATE users
            SET xp = xp + 50, moedinhas = moedinhas + 30, level = FLOOR((xp + 50) / 150) + 1
          WHERE id = $1`,
        [userId]
      );
    } else {
      await client.query(
        'UPDATE users SET xp = xp + 15, level = FLOOR((xp + 15) / 150) + 1 WHERE id = $1',
        [userId]
      );
    }

    await refreshAchievements(client, userId);

    return {
      message: completedNow
        ? '🎉 Parabéns! Você atingiu 100% da sua meta!'
        : `R$ ${amount.toFixed(2)} guardados com sucesso nesta meta!`,
    };
  });
}

// Apaga uma meta do próprio usuário.
export async function deleteGoal(userId: number, goalId: string) {
  const result = await query('DELETE FROM goals WHERE id = $1 AND user_id = $2', [goalId, userId]);
  assert(result.rowCount && result.rowCount > 0, notFound('Meta não encontrada.'));
}

// Troca todo o orçamento atual pelos dados informados no formulário inicial.
// É usada tanto na primeira vez quanto quando a pessoa revisa o que preencheu.
async function replaceBudget(
  client: PoolClient,
  userId: number,
  data: OnboardingData
): Promise<void> {
  await client.query('DELETE FROM incomes WHERE user_id = $1', [userId]);
  await client.query('DELETE FROM expenses WHERE user_id = $1', [userId]);
  await client.query('DELETE FROM goals WHERE user_id = $1', [userId]);

  for (const income of data.incomes) {
    await client.query(
      'INSERT INTO incomes (id, user_id, title, amount, type, category) VALUES ($1, $2, $3, $4, $5, $6)',
      [createId('inc'), userId, income.title, income.amount, income.type, income.category]
    );
  }

  for (const expense of data.expenses) {
    await client.query(
      `INSERT INTO expenses (id, user_id, title, amount, type, category, rule_category)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        createId('exp'),
        userId,
        expense.title,
        expense.amount,
        expense.type,
        expense.category,
        expense.ruleCategory,
      ]
    );
  }

  for (const goal of data.goals) {
    await client.query(
      `INSERT INTO goals (id, user_id, title, target_amount, current_amount, category, goal_type, deadline_months, icon)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        createId('goal'),
        userId,
        goal.title,
        goal.targetAmount,
        goal.currentAmount,
        goal.category,
        goal.type,
        goal.deadlineMonths,
        'target',
      ]
    );
  }
}

// Confere se um ganho do formulário inicial está completo e válido.
function parseOnboardingIncome(raw: unknown, index: number): OnboardingIncome {
  const item = (raw ?? {}) as Record<string, unknown>;
  const title = String(item.title ?? '').trim();
  const amount = parseAmount(item.amount);
  const type = item.type === 'fixo' ? 'fixo' : 'variavel';
  const category = String(item.category ?? '').trim() || 'Outro';

  assert(title.length >= 2, badRequest(`Ganho ${index + 1}: informe uma descrição.`));
  assert(
    Number.isFinite(amount) && amount > 0,
    badRequest(`Ganho ${index + 1}: informe um valor maior que zero.`)
  );

  return { title, amount, type, category };
}

// Confere se um gasto do formulário inicial está completo e válido.
function parseOnboardingExpense(raw: unknown, index: number): OnboardingExpense {
  const item = (raw ?? {}) as Record<string, unknown>;
  const title = String(item.title ?? '').trim();
  const amount = parseAmount(item.amount);
  const type = item.type === 'fixo' ? 'fixo' : 'variavel';
  const category = String(item.category ?? '').trim() || 'Outro';
  const ruleCategory = item.ruleCategory === 'necessidade' ? 'necessidade' : 'desejo';

  assert(title.length >= 2, badRequest(`Gasto ${index + 1}: informe uma descrição.`));
  assert(
    Number.isFinite(amount) && amount > 0,
    badRequest(`Gasto ${index + 1}: informe um valor maior que zero.`)
  );

  return { title, amount, type, category, ruleCategory };
}

// Confere se uma meta do formulário inicial está completa e válida.
function parseOnboardingGoal(raw: unknown, index: number): OnboardingGoal {
  const item = (raw ?? {}) as Record<string, unknown>;
  const title = String(item.title ?? '').trim();
  const targetAmount = parseAmount(item.targetAmount);
  const currentAmount = Math.max(0, parseAmount(item.currentAmount ?? 0) || 0);
  const type = item.type === 'fixa' ? 'fixa' : 'variavel';
  const category = String(item.category ?? '').trim() || 'Outro';
  const deadlineMonths = Math.min(120, Math.max(1, Math.round(Number(item.deadlineMonths) || 3)));

  assert(title.length >= 2, badRequest(`Meta ${index + 1}: informe um nome.`));
  assert(
    Number.isFinite(targetAmount) && targetAmount > 0,
    badRequest(`Meta ${index + 1}: informe um valor alvo maior que zero.`)
  );
  assert(
    currentAmount < targetAmount,
    badRequest(`Meta ${index + 1}: o valor já guardado deve ser menor que o alvo.`)
  );

  return { title, targetAmount, currentAmount, type, category, deadlineMonths };
}

// Garante que a lista recebida é realmente uma lista e não passou do limite.
function parseList(raw: unknown, label: string): unknown[] {
  if (raw === undefined || raw === null) return [];
  assert(Array.isArray(raw), badRequest(`Lista de ${label} inválida.`));
  assert(
    raw.length <= MAX_ONBOARDING_ITEMS,
    badRequest(`Informe no máximo ${MAX_ONBOARDING_ITEMS} itens em ${label}.`)
  );
  return raw;
}

// Recebe o que a pessoa informou no primeiro acesso, salva no perfil e
// monta o orçamento inicial. Pode ser chamada de novo para revisar os dados.
export async function completeOnboarding(
  userId: number,
  payload: { incomes?: unknown; expenses?: unknown; goals?: unknown }
) {
  const incomes = parseList(payload.incomes, 'ganhos').map(parseOnboardingIncome);
  const expenses = parseList(payload.expenses, 'gastos').map(parseOnboardingExpense);
  const goals = parseList(payload.goals, 'metas').map(parseOnboardingGoal);

  assert(
    incomes.length + expenses.length + goals.length > 0,
    badRequest('Preencha pelo menos uma renda, um gasto ou uma meta para começar.')
  );

  const data: OnboardingData = {
    completedAt: new Date().toISOString(),
    incomes,
    expenses,
    goals,
  };

  return withTransaction(async (client) => {
    await replaceBudget(client, userId, data);
    await client.query(
      'UPDATE users SET onboarding = $2::jsonb, onboarding_completed = TRUE WHERE id = $1',
      [userId, JSON.stringify(data)]
    );
    await refreshAchievements(client, userId);
  });
}

// Limpa ganhos, gastos e metas e faz o onboarding voltar a ficar pendente.
export async function resetBudget(userId: number) {
  return withTransaction(async (client) => {
    await client.query('DELETE FROM incomes WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM expenses WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM goals WHERE user_id = $1', [userId]);
    await client.query(
      'UPDATE users SET onboarding = NULL, onboarding_completed = FALSE WHERE id = $1',
      [userId]
    );
    await refreshAchievements(client, userId);
  });
}
