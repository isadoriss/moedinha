import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type {
  Achievement,
  CategoryId,
  DailyQuest,
  LeaderboardPlayer,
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
import {
  api,
  errorMessage,
  tokenStore,
  type AppState,
  type AuthPayload,
  type HistoryItem,
} from '../lib/api';
import { sound } from '../utils/audio';

export type { HistoryItem } from '../lib/api';

export type AppView =
  | 'home'
  | 'auth'
  | 'onboarding'
  | 'quiz'
  | 'result'
  | 'historico'
  | 'sobre'
  | 'aprender'
  | 'missoes'
  | 'orcamento';

export interface ActionResult {
  success: boolean;
  message: string;
}

interface AppContextType {
  currentView: AppView;
  activeCategoryId: CategoryId;
  activeLessonId: string | null;
  user: UserProfile;
  history: HistoryItem[];
  lastQuizResult: QuizResultRecord | null;
  quests: DailyQuest[];
  achievements: Achievement[];
  shopItems: ShopItem[];
  shopTransactions: ShopTransaction[];
  leaderboard: LeaderboardPlayer[];
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  goals: GoalItem[];
  soundEnabled: boolean;
  isBootstrapping: boolean;
  bootstrapError: string | null;
  syncError: string | null;
  toggleSound: () => void;
  clearSyncError: () => void;
  navigateTo: (view: AppView, categoryId?: CategoryId) => void;
  startQuiz: (categoryId: CategoryId) => void;
  retakeCurrentQuiz: () => void;
  finishQuiz: (result: QuizResultRecord) => Promise<void>;
  openLesson: (lessonId: string) => void;
  loseHeart: () => void;
  refillHearts: () => Promise<ActionResult>;
  claimQuest: (questId: string) => Promise<void>;
  claimAchievement: (achievementId: string) => Promise<void>;
  buyShopItem: (itemId: string) => Promise<ActionResult>;
  useHint: () => Promise<ActionResult>;
  hintCount: number;
  addIncome: (item: Omit<IncomeItem, 'id'>) => Promise<ActionResult>;
  deleteIncome: (id: string) => Promise<ActionResult>;
  addExpense: (item: Omit<ExpenseItem, 'id'>) => Promise<ActionResult>;
  deleteExpense: (id: string) => Promise<ActionResult>;
  addGoal: (goal: Omit<GoalItem, 'id'>) => Promise<ActionResult>;
  depositToGoal: (goalId: string, amount: number) => Promise<ActionResult>;
  deleteGoal: (id: string) => Promise<ActionResult>;
  resetBudget: () => Promise<ActionResult>;
  completeOnboarding: (payload: OnboardingPayload) => Promise<ActionResult>;
  updateUser: (data: Partial<UserProfile>) => Promise<void>;
  login: (payload: AuthPayload) => Promise<ActionResult>;
  register: (payload: AuthPayload) => Promise<ActionResult>;
  logout: () => Promise<void>;
}

const EMPTY_USER: UserProfile = {
  name: '',
  email: '',
  age: 0,
  moedinhas: 0,
  streakDays: 0,
  hearts: 0,
  maxHearts: 5,
  xp: 0,
  level: 1,
  streakFreeze: 0,
  isLoggedIn: false,
  onboardingCompleted: false,
  onboarding: null,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [activeCategoryId, setActiveCategoryId] = useState<CategoryId>('poupanca');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [user, setUser] = useState<UserProfile>(EMPTY_USER);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [lastQuizResult, setLastQuizResult] = useState<QuizResultRecord | null>(null);
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  // Histórico das compras feitas na lojinha.
  const [shopTransactions, setShopTransactions] = useState<ShopTransaction[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);

  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const hydrate = (state: AppState, options: { resetResult?: boolean } = {}) => {
    setUser(state.user);
    setHistory(state.history);
    setQuests(state.quests);
    setAchievements(state.achievements);
    setShopItems(state.shopItems);
    setShopTransactions(state.shopTransactions ?? []);
    setLeaderboard(state.leaderboard);
    setIncomes(state.incomes);
    setExpenses(state.expenses);
    setGoals(state.goals);
    setLastQuizResult((previous) =>
      options.resetResult ? state.lastResult : (state.lastResult ?? previous)
    );
  };

  const clearSession = () => {
    tokenStore.clear();
    setUser(EMPTY_USER);
    setHistory([]);
    setQuests([]);
    setAchievements([]);
    setShopItems([]);
    setShopTransactions([]);
    setLeaderboard([]);
    setIncomes([]);
    setExpenses([]);
    setGoals([]);
    setLastQuizResult(null);
  };

  const handleFailure = (error: unknown): string => {
    const message = errorMessage(error);
    const isSessionIssue = (error as { status?: number }).status === 401;

    if (isSessionIssue) {
      clearSession();
      setCurrentView('auth');
      setBootstrapError('Sua sessão expirou. Entre novamente para continuar.');
      return 'Sua sessão expirou. Entre novamente.';
    }

    setSyncError(message);
    return message;
  };

  const runSync = async (
    action: () => Promise<{ state: AppState; message?: string }>
  ): Promise<ActionResult> => {
    try {
      const payload = await action();
      hydrate(payload.state);
      setSyncError(null);
      return { success: true, message: payload.message ?? 'Tudo certo!' };
    } catch (error) {
      return { success: false, message: handleFailure(error) };
    }
  };

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      if (!api.hasToken()) {
        setIsBootstrapping(false);
        setCurrentView('auth');
        return;
      }

      try {
        const { state } = await api.getState();
        if (cancelled) return;
        hydrate(state, { resetResult: true });
        setBootstrapError(null);
        // Sem cadastro inicial preenchido, a pessoa começa pelo onboarding.
        setCurrentView(state.user.onboardingCompleted ? 'home' : 'onboarding');
      } catch (error) {
        if (cancelled) return;
        tokenStore.clear();
        setBootstrapError(errorMessage(error));
        setCurrentView('auth');
      } finally {
        if (!cancelled) setIsBootstrapping(false);
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSound = () => {
    setSoundEnabled((previous) => {
      const next = !previous;
      sound.enabled = next;
      if (next) sound.playClick();
      return next;
    });
  };

  const clearSyncError = () => setSyncError(null);

  const navigateTo = (view: AppView, categoryId?: CategoryId) => {
    if (categoryId) setActiveCategoryId(categoryId);
    sound.playClick();
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startQuiz = (categoryId: CategoryId) => {
    setActiveCategoryId(categoryId);
    sound.playClick();
    setCurrentView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const retakeCurrentQuiz = () => {
    sound.playClick();
    setCurrentView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishQuiz = async (result: QuizResultRecord) => {
    try {
      const payload = await api.submitQuizResult({
        categoryId: result.categoryId,
        categoryTitle: result.categoryTitle,
        score: result.score,
        totalQuestions: result.totalQuestions,
        timeElapsedSeconds: result.timeElapsedSeconds,
        answers: result.answers,
      });

      hydrate(payload.state);
      setLastQuizResult(payload.result);
      setSyncError(null);
      sound.playFanfare();
      setCurrentView('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      handleFailure(error);
    }
  };

  const openLesson = (lessonId: string) => {
    sound.playClick();
    setActiveLessonId(lessonId);
    setCurrentView('aprender');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    void runSync(() => api.readLesson(lessonId));
  };

  const loseHeart = () => {
    setUser((previous) => ({
      ...previous,
      hearts: Math.max(0, previous.hearts - 1),
    }));
  };

  const refillHearts = async (): Promise<ActionResult> => {
    const result = await runSync(() => api.refillHearts());
    if (result.success) sound.playCoin();
    return result;
  };

  const claimQuest = async (questId: string) => {
    const result = await runSync(() => api.claimQuest(questId));
    if (result.success) sound.playCoin();
  };

  const claimAchievement = async (achievementId: string) => {
    const result = await runSync(() => api.claimAchievement(achievementId));
    if (result.success) sound.playFanfare();
  };

  const buyShopItem = async (itemId: string): Promise<ActionResult> => {
    const result = await runSync(() => api.purchaseShopItem(itemId));
    if (result.success) sound.playCoin();
    return result;
  };

  // Quantas dicas o usuário tem guardadas (vem da loja, não de um contador local).
  const hintCount = shopItems.find((item) => item.type === 'hint')?.ownedCount ?? 0;

  // Consome 1 dica da mochila; quem chama aplica o efeito na pergunta atual.
  const useHint = async (): Promise<ActionResult> => {
    const result = await runSync(() => api.useHint());
    if (result.success) sound.playClick();
    return result;
  };

  const addIncome = async (item: Omit<IncomeItem, 'id'>): Promise<ActionResult> => {
    const result = await runSync(() => api.addIncome(item));
    if (result.success) sound.playCoin();
    return result;
  };

  const deleteIncome = async (id: string): Promise<ActionResult> => {
    sound.playClick();
    return runSync(() => api.deleteIncome(id));
  };

  const addExpense = async (item: Omit<ExpenseItem, 'id'>): Promise<ActionResult> => {
    const result = await runSync(() => api.addExpense(item));
    if (result.success) sound.playClick();
    return result;
  };

  const deleteExpense = async (id: string): Promise<ActionResult> => {
    sound.playClick();
    return runSync(() => api.deleteExpense(id));
  };

  const addGoal = async (goal: Omit<GoalItem, 'id'>): Promise<ActionResult> => {
    const result = await runSync(() => api.addGoal(goal));
    if (result.success) sound.playFanfare();
    return result;
  };

  const depositToGoal = async (goalId: string, amount: number): Promise<ActionResult> => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { success: false, message: 'Digite um valor válido maior que zero.' };
    }

    const result = await runSync(() => api.depositToGoal(goalId, amount));
    if (result.success) sound.playCoin();
    return result;
  };

  const deleteGoal = async (id: string): Promise<ActionResult> => {
    sound.playClick();
    return runSync(() => api.deleteGoal(id));
  };

  const resetBudget = async (): Promise<ActionResult> => {
    sound.playClick();
    return runSync(() => api.resetBudget());
  };

  // Envia o formulário do primeiro acesso e, se der certo, abre o orçamento.
  const completeOnboarding = async (payload: OnboardingPayload): Promise<ActionResult> => {
    const result = await runSync(() => api.completeOnboarding(payload));
    if (result.success) {
      sound.playFanfare();
      setCurrentView('orcamento');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return result;
  };

  const updateUser = async (data: Partial<UserProfile>) => {
    await runSync(() =>
      api.updateProfile({
        name: data.name,
        email: data.email,
        age: data.age,
      })
    );
  };

  const login = async (payload: AuthPayload): Promise<ActionResult> => {
    try {
      const { state } = await api.login(payload);
      hydrate(state, { resetResult: true });
      setSyncError(null);
      setBootstrapError(null);
      sound.playCoin();
      setCurrentView(state.user.onboardingCompleted ? 'home' : 'onboarding');
      return { success: true, message: `Bem-vindo de volta, ${state.user.name}!` };
    } catch (error) {
      return { success: false, message: errorMessage(error) };
    }
  };

  const register = async (payload: AuthPayload): Promise<ActionResult> => {
    try {
      const { state } = await api.register(payload);
      hydrate(state, { resetResult: true });
      setSyncError(null);
      setBootstrapError(null);
      sound.playFanfare();
      setCurrentView('onboarding');
      return { success: true, message: `Perfil criado! Boas-vindas, ${state.user.name}!` };
    } catch (error) {
      return { success: false, message: errorMessage(error) };
    }
  };

  const logout = async () => {
    sound.playClick();
    try {
      await api.logout();
    } catch {
      tokenStore.clear();
    }
    clearSession();
    setSyncError(null);
    setBootstrapError(null);
    setCurrentView('auth');
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        activeCategoryId,
        activeLessonId,
        user,
        history,
        lastQuizResult,
        quests,
        achievements,
        shopItems,
        shopTransactions,
        leaderboard,
        incomes,
        expenses,
        goals,
        soundEnabled,
        isBootstrapping,
        bootstrapError,
        syncError,
        toggleSound,
        clearSyncError,
        navigateTo,
        startQuiz,
        retakeCurrentQuiz,
        finishQuiz,
        openLesson,
        loseHeart,
        refillHearts,
        claimQuest,
        claimAchievement,
        buyShopItem,
        useHint,
        hintCount,
        addIncome,
        deleteIncome,
        addExpense,
        deleteExpense,
        addGoal,
        depositToGoal,
        deleteGoal,
        resetBudget,
        completeOnboarding,
        updateUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
