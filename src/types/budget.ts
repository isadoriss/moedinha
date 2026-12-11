// "fixo" = acontece todo mês; "variavel" = acontece de vez em quando.
export type IncomeType = 'fixo' | 'variavel';
export type ExpenseType = 'fixo' | 'variavel';
// Separa o gasto essencial (necessidade) do gasto de lazer (desejo).
export type RuleCategory = 'necessidade' | 'desejo';
// Meta fixa = guarda todo mês; meta variável = guarda quando sobra.
export type GoalType = 'fixa' | 'variavel';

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

export interface OnboardingIncome {
  title: string;
  amount: number;
  type: IncomeType;
  category: string;
}

export interface OnboardingExpense extends OnboardingIncome {
  ruleCategory: RuleCategory;
}

export interface OnboardingGoal {
  title: string;
  targetAmount: number;
  currentAmount: number;
  type: GoalType;
  category: string;
  deadlineMonths: number;
}

// O que a pessoa respondeu no primeiro acesso. Fica no perfil
// para poder ser revisto e editado depois.
export interface OnboardingData {
  completedAt: string;
  incomes: OnboardingIncome[];
  expenses: OnboardingExpense[];
  goals: OnboardingGoal[];
}

// Formato enviado ao servidor quando o formulário inicial é salvo.
export interface OnboardingPayload {
  incomes: OnboardingIncome[];
  expenses: OnboardingExpense[];
  goals: OnboardingGoal[];
}

export interface BudgetState {
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  goals: GoalItem[];
}
