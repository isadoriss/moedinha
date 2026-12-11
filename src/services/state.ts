import { query } from '../db/pool.js';
import {
  ACHIEVEMENT_DEFINITIONS,
  LEADERBOARD_AVATARS,
  QUEST_DEFINITIONS,
  SHOP_ITEMS,
} from '../data/catalog.js';
import { unauthorized } from '../lib/errors.js';
import type {
  Achievement,
  AppState,
  CategoryId,
  DailyQuest,
  GoalType,
  HistoryItem,
  LeaderboardPlayer,
  OnboardingData,
  QuizResultRecord,
  ShopTransaction,
  UserProfile,
} from '../types.js';

export interface UserRow {
  id: number;
  name: string;
  email: string;
  age: number;
  moedinhas: number;
  streak_days: number;
  hearts: number;
  max_hearts: number;
  xp: number;
  level: number;
  streak_freeze: number;
  last_score: number | null;
  last_score_total: number | null;
  last_score_category_title: string | null;
  onboarding_completed: boolean;
  onboarding: OnboardingData | null;
}

interface QuizResultRow {
  id: string;
  category_id: string;
  category_title: string;
  score: number;
  total_questions: number;
  time_elapsed_seconds: number;
  moedinhas_earned: number;
  xp_earned: number;
  answers: QuizResultRecord['answers'];
  created_at: Date;
}

interface QuestRow {
  quest_id: string;
  progress: number;
  claimed: boolean;
}

interface AchievementRow {
  achievement_id: string;
  progress: number;
  unlocked: boolean;
  claimed: boolean;
}

interface ItemRow {
  item_id: string;
  quantity: number;
}

interface IncomeRow {
  id: string;
  title: string;
  amount: string;
  type: string;
  category: string;
  created_at: Date;
}

interface ExpenseRow extends IncomeRow {
  rule_category: string;
}

interface GoalRow {
  id: string;
  title: string;
  target_amount: string;
  current_amount: string;
  category: string;
  goal_type: string;
  deadline_months: number;
  icon: string;
}

interface ShopTransactionRow {
  id: string;
  item_id: string;
  item_name: string;
  benefit: string;
  cost: number;
  balance_after: number;
  created_at: Date;
}

// Transforma uma data em texto amigável ("Hoje", "Ontem", "Há 2 semanas").
export function relativeDateText(date: Date): string {
  const now = new Date();
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);

  if (diffDays <= 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `Há ${diffDays} dias`;
  if (diffDays < 14) return 'Há 1 semana';
  if (diffDays < 30) return `Há ${Math.round(diffDays / 7)} semanas`;
  return `Há ${Math.round(diffDays / 30)} meses`;
}

// Converte os dados crus do banco no perfil que o site usa,
// incluindo se o onboarding já foi preenchido.
export function mapUser(row: UserRow): UserProfile {
  const user: UserProfile = {
    id: row.id,
    name: row.name,
    email: row.email,
    age: row.age,
    moedinhas: row.moedinhas,
    streakDays: row.streak_days,
    hearts: row.hearts,
    maxHearts: row.max_hearts,
    xp: row.xp,
    level: row.level,
    streakFreeze: row.streak_freeze,
    isLoggedIn: true,
    onboardingCompleted: row.onboarding_completed ?? false,
    onboarding: row.onboarding ?? null,
  };

  if (row.last_score !== null && row.last_score_total !== null) {
    user.lastScore = {
      score: row.last_score,
      total: row.last_score_total,
      categoryTitle: row.last_score_category_title ?? 'Quiz concluído',
    };
  }

  return user;
}

// Busca o usuário pelo número de identificação; se não existir, encerra a sessão.
export async function findUserById(userId: number): Promise<UserRow> {
  const result = await query<UserRow>('SELECT * FROM users WHERE id = $1', [userId]);
  const user = result.rows[0];
  if (!user) throw unauthorized();
  return user;
}

// Junta as missões do catálogo com o progresso salvo de cada usuário.
async function loadQuests(userId: number): Promise<DailyQuest[]> {
  const result = await query<QuestRow>(
    'SELECT quest_id, progress, claimed FROM user_quests WHERE user_id = $1',
    [userId]
  );
  const byId = new Map(result.rows.map((row) => [row.quest_id, row]));

  return QUEST_DEFINITIONS.map((definition) => {
    const row = byId.get(definition.id);
    return {
      ...definition,
      progress: row ? Math.min(row.progress, definition.total) : 0,
      claimed: row?.claimed ?? false,
    };
  });
}

// Junta as conquistas do catálogo com o progresso salvo de cada usuário.
async function loadAchievements(userId: number): Promise<Achievement[]> {
  const result = await query<AchievementRow>(
    'SELECT achievement_id, progress, unlocked, claimed FROM user_achievements WHERE user_id = $1',
    [userId]
  );
  const byId = new Map(result.rows.map((row) => [row.achievement_id, row]));

  return ACHIEVEMENT_DEFINITIONS.map((definition) => {
    const row = byId.get(definition.id);
    const progress = row?.progress ?? 0;
    return {
      ...definition,
      progress,
      unlocked: row?.unlocked ?? progress >= definition.maxProgress,
      claimed: row?.claimed ?? false,
    };
  });
}

// Mostra os produtos da lojinha junto com quantos o usuário já tem.
async function loadShopItems(userId: number) {
  const result = await query<ItemRow>(
    'SELECT item_id, quantity FROM user_items WHERE user_id = $1',
    [userId]
  );
  const byId = new Map(result.rows.map((row) => [row.item_id, row.quantity]));

  return SHOP_ITEMS.map((item) => ({
    ...item,
    ownedCount: byId.get(item.id) ?? 0,
  }));
}

// Lista as compras mais recentes do usuário para o "registro de compras".
async function loadShopTransactions(userId: number): Promise<ShopTransaction[]> {
  const result = await query<ShopTransactionRow>(
    `SELECT id, item_id, item_name, benefit, cost, balance_after, created_at
       FROM shop_transactions
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 20`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    itemId: row.item_id,
    itemName: row.item_name,
    benefit: row.benefit,
    cost: row.cost,
    balanceAfter: row.balance_after,
    createdAt: row.created_at.toISOString(),
  }));
}

// Monta o ranking com os usuários reais, do maior saldo para o menor.
async function loadLeaderboard(userId: number): Promise<LeaderboardPlayer[]> {
  const result = await query<{
    id: number;
    name: string;
    moedinhas: number;
    streak_days: number;
  }>(
    'SELECT id, name, moedinhas, streak_days FROM users ORDER BY moedinhas DESC, id ASC LIMIT 10'
  );

  return result.rows.map((row, index) => {
    const isUser = row.id === userId;
    return {
      rank: index + 1,
      name: isUser ? `${row.name} (Você)` : row.name,
      moedinhas: row.moedinhas,
      streak: row.streak_days,
      isUser,
      avatarBg: LEADERBOARD_AVATARS[index % LEADERBOARD_AVATARS.length],
    };
  });
}

// Carrega as últimas rodadas de quiz feitas pelo usuário.
async function loadHistory(userId: number): Promise<QuizResultRow[]> {
  const result = await query<QuizResultRow>(
    `SELECT id, category_id, category_title, score, total_questions, time_elapsed_seconds,
            moedinhas_earned, xp_earned, answers, created_at
       FROM quiz_results
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 30`,
    [userId]
  );
  return result.rows;
}

export function mapHistoryRow(row: QuizResultRow): HistoryItem {
  return {
    id: row.id,
    categoryId: row.category_id as CategoryId,
    categoryTitle: row.category_title,
    relativeDateText: relativeDateText(row.created_at),
    score: row.score,
    totalQuestions: row.total_questions,
    date: row.created_at.toISOString(),
  };
}

export function mapResultRow(row: QuizResultRow): QuizResultRecord {
  return {
    ...mapHistoryRow(row),
    date: row.created_at.toISOString(),
    timeElapsedSeconds: row.time_elapsed_seconds,
    answers: row.answers ?? [],
    moedinhasEarned: row.moedinhas_earned,
    xpEarned: row.xp_earned,
  };
}

// Reúne tudo o que o site precisa em uma única resposta:
// perfil, histórico, missões, conquistas, loja, compras, ranking e orçamento.
export async function getAppState(
  userId: number
): Promise<{ state: AppState; lastResult: QuizResultRecord | null }> {
  const [
    user,
    historyRows,
    quests,
    achievements,
    shopItems,
    shopTransactions,
    leaderboard,
    incomes,
    expenses,
    goals,
  ] = await Promise.all([
    findUserById(userId),
    loadHistory(userId),
    loadQuests(userId),
    loadAchievements(userId),
    loadShopItems(userId),
    loadShopTransactions(userId),
    loadLeaderboard(userId),
    query<IncomeRow>(
      'SELECT id, title, amount, type, category, created_at FROM incomes WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    ),
    query<ExpenseRow>(
      'SELECT id, title, amount, type, category, rule_category, created_at FROM expenses WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    ),
    query<GoalRow>(
      `SELECT id, title, target_amount, current_amount, category, goal_type, deadline_months, icon
         FROM goals WHERE user_id = $1 ORDER BY created_at ASC`,
      [userId]
    ),
  ]);

  const latestRow = historyRows.find((row) => (row.answers ?? []).length > 0);
  const lastResult = latestRow ? mapResultRow(latestRow) : null;

  return {
    lastResult,
    state: {
      user: mapUser(user),
      history: historyRows.map(mapHistoryRow),
      lastResult,
      quests,
      achievements,
      shopItems,
      shopTransactions,
      leaderboard,
      incomes: incomes.rows.map((row) => ({
        id: row.id,
        title: row.title,
        amount: Number(row.amount),
        type: row.type as 'fixo' | 'variavel',
        category: row.category,
        dateAdded: row.created_at.toISOString(),
      })),
      expenses: expenses.rows.map((row) => ({
        id: row.id,
        title: row.title,
        amount: Number(row.amount),
        type: row.type as 'fixo' | 'variavel',
        category: row.category,
        ruleCategory: row.rule_category as 'necessidade' | 'desejo',
        dateAdded: row.created_at.toISOString(),
      })),
      goals: goals.rows.map((row) => ({
        id: row.id,
        title: row.title,
        targetAmount: Number(row.target_amount),
        currentAmount: Number(row.current_amount),
        category: row.category,
        type: (row.goal_type === 'fixa' ? 'fixa' : 'variavel') as GoalType,
        deadlineMonths: row.deadline_months,
        icon: row.icon,
      })),
    },
  };
}
