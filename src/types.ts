export type CategoryId = 'poupanca' | 'orcamento' | 'educacao' | 'consumo';

// "fixo" = entra/sai todo mês; "variavel" = acontece de vez em quando.
export type IncomeType = 'fixo' | 'variavel';
export type ExpenseType = 'fixo' | 'variavel';
// Separa o gasto essencial (necessidade) do gasto de lazer (desejo).
export type RuleCategory = 'necessidade' | 'desejo';
// Meta fixa = a pessoa guarda todo mês; meta variável = guarda quando sobra.
export type GoalType = 'fixa' | 'variavel';

// Dados de uma renda informada na primeira configuração do orçamento.
export interface OnboardingIncome {
  title: string;
  amount: number;
  type: IncomeType;
  category: string;
}

export interface OnboardingExpense extends OnboardingIncome {
  ruleCategory: RuleCategory;
}

// Dados de uma meta informada na primeira configuração do orçamento.
export interface OnboardingGoal {
  title: string;
  targetAmount: number;
  currentAmount: number;
  type: GoalType;
  category: string;
  deadlineMonths: number;
}

// Retrato do que a pessoa respondeu no formulário inicial.
// Fica salvo no perfil para poder ser revisto e editado depois.
export interface OnboardingData {
  completedAt: string;
  incomes: OnboardingIncome[];
  expenses: OnboardingExpense[];
  goals: OnboardingGoal[];
}

// Informações do usuário que o aplicativo usa para montar as telas.
export interface UserProfile {
  id: number;
  name: string;
  email: string;
  age: number;
  moedinhas: number;
  streakDays: number;
  hearts: number;
  maxHearts: number;
  xp: number;
  level: number;
  streakFreeze: number;
  isLoggedIn: boolean;
  onboardingCompleted: boolean;
  onboarding: OnboardingData | null;
  lastScore?: {
    score: number;
    total: number;
    categoryTitle: string;
  };
}

export interface QuestionAnswerRecord {
  questionId: number;
  questionText: string;
  selectedOptionIndex: number;
  selectedOptionText: string;
  correctOptionIndex: number;
  correctOptionText: string;
  isCorrect: boolean;
  explanation: string;
}

export interface HistoryItem {
  id: string;
  categoryId: CategoryId;
  categoryTitle: string;
  relativeDateText: string;
  score: number;
  totalQuestions: number;
  date?: string;
}

export interface QuizResultRecord extends HistoryItem {
  date: string;
  timeElapsedSeconds: number;
  answers: QuestionAnswerRecord[];
  moedinhasEarned: number;
  xpEarned: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  progress: number;
  total: number;
  rewardMoedinhas: number;
  rewardXp: number;
  claimed: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  tier: 'bronze' | 'prata' | 'ouro' | 'diamante';
  progress: number;
  maxProgress: number;
  rewardMoedinhas: number;
  unlocked: boolean;
  claimed: boolean;
}

export interface LeaderboardPlayer {
  rank: number;
  name: string;
  moedinhas: number;
  streak: number;
  isUser: boolean;
  avatarBg: string;
}

// Os dois tipos de produto da lojinha: dica (ajuda no quiz) e vida extra.
export type ShopItemType = 'hint' | 'heart';

// Produto que pode ser comprado com $MOEDINHAS.
export interface ShopItem {
  id: string;
  name: string;
  description: string;
  benefit: string;
  cost: number;
  icon: string;
  type: ShopItemType;
  ownedCount?: number;
}

// Registro de uma compra feita na lojinha, com custo e saldo restante.
export interface ShopTransaction {
  id: string;
  itemId: string;
  itemName: string;
  benefit: string;
  cost: number;
  balanceAfter: number;
  createdAt: string;
}

export interface IncomeItem {
  id: string;
  title: string;
  amount: number;
  type: IncomeType;
  category: string;
  dateAdded?: string;
}

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  type: ExpenseType;
  category: string;
  ruleCategory: RuleCategory;
  dateAdded?: string;
}

// Meta financeira do usuário, com valor alvo e quanto já foi guardado.
export interface GoalItem {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  type: GoalType;
  deadlineMonths: number;
  icon: string;
}

// Tudo o que o aplicativo precisa mostrar de uma vez para o usuário.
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
