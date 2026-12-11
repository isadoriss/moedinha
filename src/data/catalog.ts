import type { Achievement, DailyQuest, ShopItem } from '../types.js';

// Missões diárias que todo mundo recebe ao criar a conta.
// O progresso de cada pessoa fica salvo no banco, não aqui.
export const QUEST_DEFINITIONS: Omit<DailyQuest, 'progress' | 'claimed'>[] = [
  {
    id: 'quest-quiz-today',
    title: 'Prática Diária',
    description: 'Conclua pelo menos 1 quiz hoje para manter a mente afiada.',
    total: 1,
    rewardMoedinhas: 30,
    rewardXp: 25,
  },
  {
    id: 'quest-score-high',
    title: 'Pontaria Financeira',
    description: 'Acerte 4 ou mais perguntas em uma única rodada.',
    total: 4,
    rewardMoedinhas: 40,
    rewardXp: 35,
  },
  {
    id: 'quest-read-theory',
    title: 'Pílula de Sabedoria',
    description: 'Leia 1 conteúdo teórico na aba Aprender.',
    total: 1,
    rewardMoedinhas: 25,
    rewardXp: 20,
  },
];

// Conquistas de longo prazo. O quanto cada usuário já avançou é recalculado
// automaticamente depois de cada ação (quiz, aula, compra etc.).
export const ACHIEVEMENT_DEFINITIONS: Omit<
  Achievement,
  'progress' | 'unlocked' | 'claimed'
>[] = [
  {
    id: 'ach-first-quiz',
    title: 'Primeiros Passos',
    description: 'Completou seu primeiro quiz no Moedinha.',
    tier: 'bronze',
    maxProgress: 1,
    rewardMoedinhas: 50,
  },
  {
    id: 'ach-streak-7',
    title: 'Fogo Sagrado',
    description: 'Manteve 7 dias consecutivos de aprendizado.',
    tier: 'prata',
    maxProgress: 7,
    rewardMoedinhas: 100,
  },
  {
    id: 'ach-poupanca-pro',
    title: 'Mestre do Cofrinho',
    description: 'Acertou 10 perguntas na categoria Poupança e Objetivos.',
    tier: 'ouro',
    maxProgress: 10,
    rewardMoedinhas: 150,
  },
  {
    id: 'ach-theory-scholar',
    title: 'Leitor Voraz',
    description: 'Completou a leitura de todas as 4 aulas teóricas.',
    tier: 'prata',
    maxProgress: 4,
    rewardMoedinhas: 80,
  },
  {
    id: 'ach-coin-collector',
    title: 'Tesouro do Moedito',
    description: 'Acumule um saldo de 500 $MOEDINHAS.',
    tier: 'diamante',
    maxProgress: 500,
    rewardMoedinhas: 200,
  },
];

// Produtos simples da lojinha. "benefit" é o que a pessoa ganha ao comprar
// e aparece tanto no cartão do produto quanto no histórico de compras.
// Identificador do produto "dica", usado também quando o usuário usa o item no quiz.
export const HINT_ITEM_ID = 'item-hint';

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: HINT_ITEM_ID,
    name: 'Dica do Moedito',
    description: 'Elimina uma alternativa errada da pergunta atual do quiz.',
    benefit: '+1 dica',
    cost: 20,
    icon: 'lightbulb',
    type: 'hint',
  },
  {
    id: 'item-extra-heart',
    name: 'Vida Extra',
    description: 'Recupera 1 coração e aumenta seu limite máximo de vidas.',
    benefit: '+1 vida',
    cost: 30,
    icon: 'heart',
    type: 'heart',
  },
];

// Quanto custa encher todos os corações de uma vez.
export const HEARTS_REFILL_COST = 35;

// Limite máximo de vidas que a pessoa pode acumular comprando "Vida Extra".
export const MAX_HEARTS = 10;

// Cores dos avatares do ranking, usadas uma atrás da outra conforme a posição.
export const LEADERBOARD_AVATARS = [
  'bg-emerald-600',
  'bg-blue-600',
  'bg-purple-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-teal-600',
  'bg-[#8C581F]',
];
