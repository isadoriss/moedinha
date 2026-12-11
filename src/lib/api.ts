// Cliente HTTP da aplicação: concentra o fetch tipado da API, o contrato de estado global
// (AppState/ActionResponse) e o armazenamento do token de sessão.
// Exporta ApiError, tokenStore, o objeto `api` (auth, quiz, gamificação e orçamento) e errorMessage.
import type {
  Achievement,
  CategoryId,
  DailyQuest,
  LeaderboardPlayer,
  QuestionAnswerRecord,
  QuizResultRecord,
  ShopItem,
  ShopTransaction,
  UserProfile,
} from '../types/quiz';
import type {
  ExpenseItem,
  GoalItem,
  IncomeItem,
  OnboardingPayload,
} from '../types/budget';

export interface HistoryItem {
  id: string;
  categoryId: CategoryId;
  categoryTitle: string;
  relativeDateText: string;
  score: number;
  totalQuestions: number;
  date?: string;
}

// Tudo o que a API devolve de uma vez para o site montar as telas.
export interface AppState {
  user: UserProfile;
  history: HistoryItem[];
  lastResult: QuizResultRecord | null;
  quests: DailyQuest[];
  achievements: Achievement[];
  shopItems: ShopItem[];
  shopTransactions: ShopTransaction[];
  leaderboard: LeaderboardPlayer[];
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  goals: GoalItem[];
}

export interface ActionResponse {
  state: AppState;
  message?: string;
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const TOKEN_KEY = 'moedinha_token';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = 'error') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // storage indisponível (modo privado): a sessão vale só na aba atual
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
  },
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {};

  // POST/PATCH sempre enviam objeto JSON (mesmo vazio) para não esbarrar em parsers de conteúdo
  const sendsJson = method === 'POST' || method === 'PATCH';
  if (sendsJson) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: sendsJson ? JSON.stringify(body ?? {}) : undefined,
    });
  } catch {
    throw new ApiError(
      'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.',
      0,
      'network_error'
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: string; code?: string } }
    | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message ?? 'Não foi possível concluir a operação.',
      response.status,
      payload?.error?.code ?? 'error'
    );
  }

  return payload as T;
}

export interface AuthPayload {
  name?: string;
  email: string;
  age?: number;
  password: string;
}

export interface AuthResponse {
  token: string;
  state: AppState;
}

export interface QuizSubmissionPayload {
  categoryId: CategoryId;
  categoryTitle: string;
  score: number;
  totalQuestions: number;
  timeElapsedSeconds: number;
  answers: QuestionAnswerRecord[];
}

export const api = {
  hasToken: (): boolean => Boolean(tokenStore.get()),

  async register(payload: AuthPayload): Promise<AuthResponse> {
    const result = await request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    tokenStore.set(result.token);
    return result;
  },

  async login(payload: AuthPayload): Promise<AuthResponse> {
    const result = await request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    tokenStore.set(result.token);
    return result;
  },

  async logout(): Promise<void> {
    try {
      await request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } finally {
      tokenStore.clear();
    }
  },

  getState: () => request<{ state: AppState }>('/api/state'),

  updateProfile: (payload: { name?: string; email?: string; age?: number }) =>
    request<ActionResponse>('/api/user', { method: 'PATCH', body: payload }),

  // Envia rendas, gastos e metas do primeiro acesso e devolve o estado atualizado.
  completeOnboarding: (payload: OnboardingPayload) =>
    request<ActionResponse>('/api/onboarding', { method: 'POST', body: payload }),

  submitQuizResult: (payload: QuizSubmissionPayload) =>
    request<ActionResponse & { result: QuizResultRecord }>('/api/quiz/results', {
      method: 'POST',
      body: payload,
    }),

  readLesson: (lessonId: string) =>
    request<ActionResponse>(`/api/lessons/${encodeURIComponent(lessonId)}/read`, {
      method: 'POST',
    }),

  claimQuest: (questId: string) =>
    request<ActionResponse>(`/api/quests/${encodeURIComponent(questId)}/claim`, {
      method: 'POST',
    }),

  claimAchievement: (achievementId: string) =>
    request<ActionResponse>(`/api/achievements/${encodeURIComponent(achievementId)}/claim`, {
      method: 'POST',
    }),

  purchaseShopItem: (itemId: string) =>
    request<ActionResponse>(`/api/shop/${encodeURIComponent(itemId)}/purchase`, {
      method: 'POST',
    }),

  refillHearts: () => request<ActionResponse>('/api/shop/hearts/refill', { method: 'POST' }),

  // Usa uma dica comprada na lojinha (elimina uma alternativa errada no quiz).
  useHint: () => request<ActionResponse>('/api/shop/hints/use', { method: 'POST' }),

  addIncome: (payload: Pick<IncomeItem, 'title' | 'amount' | 'type' | 'category'>) =>
    request<ActionResponse>('/api/incomes', { method: 'POST', body: payload }),

  deleteIncome: (incomeId: string) =>
    request<ActionResponse>(`/api/incomes/${encodeURIComponent(incomeId)}`, {
      method: 'DELETE',
    }),

  addExpense: (
    payload: Pick<ExpenseItem, 'title' | 'amount' | 'type' | 'category' | 'ruleCategory'>
  ) => request<ActionResponse>('/api/expenses', { method: 'POST', body: payload }),

  deleteExpense: (expenseId: string) =>
    request<ActionResponse>(`/api/expenses/${encodeURIComponent(expenseId)}`, {
      method: 'DELETE',
    }),

  addGoal: (
    payload: Pick<
      GoalItem,
      'title' | 'targetAmount' | 'currentAmount' | 'category' | 'type' | 'deadlineMonths' | 'icon'
    >
  ) => request<ActionResponse>('/api/goals', { method: 'POST', body: payload }),

  depositToGoal: (goalId: string, amount: number) =>
    request<ActionResponse>(`/api/goals/${encodeURIComponent(goalId)}/deposits`, {
      method: 'POST',
      body: { amount },
    }),

  deleteGoal: (goalId: string) =>
    request<ActionResponse>(`/api/goals/${encodeURIComponent(goalId)}`, { method: 'DELETE' }),

  resetBudget: () => request<ActionResponse>('/api/budget/reset', { method: 'POST' }),
};

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Algo deu errado. Tente novamente.';
}
