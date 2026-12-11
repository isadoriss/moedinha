import type { FastifyInstance, FastifyRequest } from 'fastify';
import { bearerToken, requireUserId } from '../lib/http.js';
import {
  loginAccount,
  logoutAccount,
  registerAccount,
  updateProfile,
} from '../services/auth.js';
import {
  claimAchievement,
  buyShopItem,
  claimQuest,
  refillHearts,
  useHint,
} from '../services/gamification.js';
import { getAppState } from '../services/state.js';
import { markLessonRead, submitQuizResult } from '../services/quiz.js';
import {
  addExpense,
  addGoal,
  addIncome,
  completeOnboarding,
  deleteExpense,
  deleteGoal,
  deleteIncome,
  depositToGoal,
  resetBudget,
} from '../services/budget.js';

type Body = Record<string, unknown>;

const bodyOf = (request: FastifyRequest): Body => (request.body ?? {}) as Body;

const statePayload = (userId: number) => getAppState(userId);

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health', async () => ({ status: 'ok' }));

  app.post('/api/auth/register', async (request, reply) => {
    const body = bodyOf(request);
    const { token, userId } = await registerAccount({
      name: body.name as string | undefined,
      email: body.email as string | undefined,
      age: body.age as number | string | undefined,
      password: body.password as string | undefined,
    });

    const { state } = await statePayload(userId);
    reply.code(201);
    return { token, state };
  });

  app.post('/api/auth/login', async (request) => {
    const body = bodyOf(request);
    const { token, userId } = await loginAccount({
      email: body.email as string | undefined,
      password: body.password as string | undefined,
    });

    const { state } = await statePayload(userId);
    return { token, state };
  });

  app.post('/api/auth/logout', async (request) => {
    const token = bearerToken(request);
    if (token) await logoutAccount(token);
    return { ok: true };
  });

  app.get('/api/state', async (request) => {
    const userId = await requireUserId(request);
    const { state } = await statePayload(userId);
    return { state };
  });

  // Recebe o formulário do primeiro acesso e monta o orçamento inicial.
  // Pode ser chamada novamente quando a pessoa quiser revisar os dados.
  app.post('/api/onboarding', async (request) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    await completeOnboarding(userId, {
      incomes: body.incomes,
      expenses: body.expenses,
      goals: body.goals,
    });

    const { state } = await statePayload(userId);
    return { state, message: 'Orçamento inicial criado com base no seu perfil!' };
  });

  app.patch('/api/user', async (request) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    await updateProfile(userId, {
      name: body.name as string | undefined,
      email: body.email as string | undefined,
      age: body.age as number | string | undefined,
    });

    const { state } = await statePayload(userId);
    return { state };
  });

  app.post('/api/quiz/results', async (request) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    const { result, message } = await submitQuizResult(userId, {
      categoryId: body.categoryId as string | undefined,
      categoryTitle: body.categoryTitle as string | undefined,
      score: body.score as number | undefined,
      totalQuestions: body.totalQuestions as number | undefined,
      timeElapsedSeconds: body.timeElapsedSeconds as number | undefined,
      answers: body.answers as never,
    });

    const { state } = await statePayload(userId);
    return { state, result, message };
  });

  app.post('/api/lessons/:lessonId/read', async (request) => {
    const userId = await requireUserId(request);
    const { lessonId } = request.params as { lessonId: string };

    await markLessonRead(userId, lessonId);
    const { state } = await statePayload(userId);
    return { state };
  });

  app.post('/api/quests/:questId/claim', async (request) => {
    const userId = await requireUserId(request);
    const { questId } = request.params as { questId: string };

    const { message } = await claimQuest(userId, questId);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  app.post('/api/achievements/:achievementId/claim', async (request) => {
    const userId = await requireUserId(request);
    const { achievementId } = request.params as { achievementId: string };

    const { message } = await claimAchievement(userId, achievementId);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  // Consome 1 dica da mochila do usuário durante o quiz.
  app.post('/api/shop/hints/use', async (request) => {
    const userId = await requireUserId(request);

    const { message } = await useHint(userId);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  // Compra um produto da lojinha: debita o saldo e registra a transação.
  app.post('/api/shop/:itemId/purchase', async (request) => {
    const userId = await requireUserId(request);
    const { itemId } = request.params as { itemId: string };

    const { message } = await buyShopItem(userId, itemId);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  app.post('/api/shop/hearts/refill', async (request) => {
    const userId = await requireUserId(request);

    const { message } = await refillHearts(userId);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  app.post('/api/incomes', async (request, reply) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    await addIncome(userId, {
      title: body.title as string | undefined,
      amount: body.amount as number | string | undefined,
      type: body.type as string | undefined,
      category: body.category as string | undefined,
    });

    const { state } = await statePayload(userId);
    reply.code(201);
    return { state };
  });

  app.delete('/api/incomes/:incomeId', async (request) => {
    const userId = await requireUserId(request);
    const { incomeId } = request.params as { incomeId: string };

    await deleteIncome(userId, incomeId);
    const { state } = await statePayload(userId);
    return { state };
  });

  app.post('/api/expenses', async (request, reply) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    await addExpense(userId, {
      title: body.title as string | undefined,
      amount: body.amount as number | string | undefined,
      type: body.type as string | undefined,
      category: body.category as string | undefined,
      ruleCategory: body.ruleCategory as string | undefined,
    });

    const { state } = await statePayload(userId);
    reply.code(201);
    return { state };
  });

  app.delete('/api/expenses/:expenseId', async (request) => {
    const userId = await requireUserId(request);
    const { expenseId } = request.params as { expenseId: string };

    await deleteExpense(userId, expenseId);
    const { state } = await statePayload(userId);
    return { state };
  });

  app.post('/api/goals', async (request, reply) => {
    const userId = await requireUserId(request);
    const body = bodyOf(request);

    await addGoal(userId, {
      title: body.title as string | undefined,
      targetAmount: body.targetAmount as number | string | undefined,
      currentAmount: body.currentAmount as number | string | undefined,
      category: body.category as string | undefined,
      type: body.type as string | undefined,
      deadlineMonths: body.deadlineMonths as number | string | undefined,
      icon: body.icon as string | undefined,
    });

    const { state } = await statePayload(userId);
    reply.code(201);
    return { state };
  });

  app.post('/api/goals/:goalId/deposits', async (request) => {
    const userId = await requireUserId(request);
    const { goalId } = request.params as { goalId: string };
    const body = bodyOf(request);

    const { message } = await depositToGoal(userId, goalId, body.amount);
    const { state } = await statePayload(userId);
    return { state, message };
  });

  app.delete('/api/goals/:goalId', async (request) => {
    const userId = await requireUserId(request);
    const { goalId } = request.params as { goalId: string };

    await deleteGoal(userId, goalId);
    const { state } = await statePayload(userId);
    return { state };
  });

  // Limpa o orçamento do usuário e deixa o cadastro inicial pendente de novo.
  app.post('/api/budget/reset', async (request) => {
    const userId = await requireUserId(request);

    await resetBudget(userId);
    const { state } = await statePayload(userId);
    return { state };
  });
}
