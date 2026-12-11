import { withTransaction } from '../db/pool.js';
import { badRequest, assert } from '../lib/errors.js';
import { createId } from '../lib/auth.js';
import { refreshAchievements } from './gamification.js';
import type { CategoryId, QuestionAnswerRecord } from '../types.js';

const CATEGORY_TITLES: Record<CategoryId, string> = {
  poupanca: 'Poupança e objetivos',
  orcamento: 'Orçamento e planejamento',
  educacao: 'Educação financeira',
  consumo: 'Consumo consciente',
};

export interface QuizSubmission {
  categoryId?: string;
  categoryTitle?: string;
  score?: number;
  totalQuestions?: number;
  timeElapsedSeconds?: number;
  answers?: QuestionAnswerRecord[];
}

function sanitizeAnswers(raw: unknown): QuestionAnswerRecord[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      questionId: Number(item.questionId) || 0,
      questionText: String(item.questionText ?? ''),
      selectedOptionIndex: Number(item.selectedOptionIndex) || 0,
      selectedOptionText: String(item.selectedOptionText ?? ''),
      correctOptionIndex: Number(item.correctOptionIndex) || 0,
      correctOptionText: String(item.correctOptionText ?? ''),
      isCorrect: Boolean(item.isCorrect),
      explanation: String(item.explanation ?? ''),
    }));
}

export async function submitQuizResult(userId: number, payload: QuizSubmission) {
  const categoryId = payload.categoryId as CategoryId | undefined;
  assert(
    categoryId && Object.keys(CATEGORY_TITLES).includes(categoryId),
    badRequest('Categoria de quiz inválida.')
  );

  const totalQuestions = Number(payload.totalQuestions);
  const score = Number(payload.score);
  assert(
    Number.isInteger(totalQuestions) && totalQuestions > 0 && totalQuestions <= 20,
    badRequest('Quantidade de perguntas inválida.')
  );
  assert(
    Number.isInteger(score) && score >= 0 && score <= totalQuestions,
    badRequest('Pontuação inválida para esta rodada.')
  );

  const answers = sanitizeAnswers(payload.answers);
  assert(answers.length === totalQuestions, badRequest('Respostas da rodada incompletas.'));

  const timeElapsedSeconds = Math.max(0, Math.round(Number(payload.timeElapsedSeconds) || 0));
  const categoryTitle = payload.categoryTitle?.trim() || CATEGORY_TITLES[categoryId];
  const moedinhasEarned = score * 10 + 20;
  const xpEarned = score * 15 + 25;
  const wrongAnswers = totalQuestions - score;
  const resultId = createId('quiz');

  return withTransaction(async (client) => {
    const inserted = await client.query<{
      id: string;
      created_at: Date;
    }>(
      `INSERT INTO quiz_results (id, user_id, category_id, category_title, score, total_questions,
                                 time_elapsed_seconds, moedinhas_earned, xp_earned, answers)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, created_at`,
      [
        resultId,
        userId,
        categoryId,
        categoryTitle,
        score,
        totalQuestions,
        timeElapsedSeconds,
        moedinhasEarned,
        xpEarned,
        JSON.stringify(answers),
      ]
    );

    await client.query(
      `UPDATE users
          SET moedinhas = moedinhas + $2,
              xp = xp + $3,
              level = FLOOR((xp + $3) / 150) + 1,
              hearts = GREATEST(0, hearts - $4),
              last_score = $5,
              last_score_total = $6,
              last_score_category_title = $7
        WHERE id = $1`,
      [userId, moedinhasEarned, xpEarned, wrongAnswers, score, totalQuestions, categoryTitle]
    );

    await client.query(
      `INSERT INTO user_quests (user_id, quest_id, progress)
       VALUES ($1, 'quest-quiz-today', 1)
       ON CONFLICT (user_id, quest_id)
       DO UPDATE SET progress = LEAST(1, user_quests.progress + 1)`,
      [userId]
    );

    if (score >= 4) {
      await client.query(
        `INSERT INTO user_quests (user_id, quest_id, progress)
         VALUES ($1, 'quest-score-high', 4)
         ON CONFLICT (user_id, quest_id)
         DO UPDATE SET progress = 4`,
        [userId]
      );
    }

    await refreshAchievements(client, userId);

    const created = inserted.rows[0];

    return {
      result: {
        id: created.id,
        categoryId,
        categoryTitle,
        date: created.created_at.toISOString(),
        relativeDateText: 'Hoje',
        score,
        totalQuestions,
        timeElapsedSeconds,
        answers,
        moedinhasEarned,
        xpEarned,
      },
      message: `Rodada salva! +${moedinhasEarned} $MOEDINHAS e +${xpEarned} XP.`,
    };
  });
}

export async function markLessonRead(userId: number, lessonId: string) {
  assert(Boolean(lessonId), badRequest('Aula inválida.'));

  return withTransaction(async (client) => {
    await client.query(
      `INSERT INTO user_quests (user_id, quest_id, progress)
       VALUES ($1, 'quest-read-theory', 1)
       ON CONFLICT (user_id, quest_id)
       DO UPDATE SET progress = LEAST(1, user_quests.progress + 1)`,
      [userId]
    );

    await refreshAchievements(client, userId);
  });
}
