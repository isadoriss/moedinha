import type { OnboardingData } from './budget';

export type CategoryId = 'poupanca' | 'orcamento' | 'educacao' | 'consumo';

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Category {
  id: CategoryId;
  title: string;
  description: string;
  questionCount: number;
  approxMinutes: number;
  iconName: string;
  questions: Question[];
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

export interface QuizResultRecord {
  id: string;
  categoryId: CategoryId;
  categoryTitle: string;
  date: string;
  relativeDateText: string;
  score: number;
  totalQuestions: number;
  timeElapsedSeconds: number;
  answers: QuestionAnswerRecord[];
  moedinhasEarned: number;
  xpEarned: number;
}

export interface TheoryLesson {
  id: string;
  categoryId: CategoryId;
  title: string;
  subtitle: string;
  readTime: string;
  tag: string;
  intro: string;
  sections: {
    title: string;
    content: string;
    practicalExample?: string;
  }[];
  malotinhoTip: string;
  moeditoChallenge: string;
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

// Registro de uma compra: o que foi comprado, quanto custou e o saldo depois.
export interface ShopTransaction {
  id: string;
  itemId: string;
  itemName: string;
  benefit: string;
  cost: number;
  balanceAfter: number;
  createdAt: string;
}

// Informações do usuário usadas para montar as telas.
export interface UserProfile {
  id?: number;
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
  // Indica se a pessoa já preencheu o formulário do primeiro acesso.
  onboardingCompleted: boolean;
  onboarding: OnboardingData | null;
  lastScore?: {
    score: number;
    total: number;
    categoryTitle: string;
  };
}
