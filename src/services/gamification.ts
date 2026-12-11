import type { PoolClient } from 'pg';
import { withTransaction } from '../db/pool.js';
import {
  ACHIEVEMENT_DEFINITIONS,
  HEARTS_REFILL_COST,
  HINT_ITEM_ID,
  MAX_HEARTS,
  QUEST_DEFINITIONS,
  SHOP_ITEMS,
} from '../data/catalog.js';
import { badRequest, assert, notFound } from '../lib/errors.js';
import { createId } from '../lib/auth.js';

interface ProgressRow {
  quiz_count: string;
  poupanca_correct: string;
  lessons_read: number;
  streak_days: number;
  moedinhas: number;
}

interface AchievementProgressResult {
  id: string;
  progress: number;
}

// Calcula quanto cada conquista já avançou para um usuário,
// olhando quizzes, aulas lidas, sequência de dias e saldo de moedinhas.
async function computeAchievementProgress(
  client: PoolClient,
  userId: number
): Promise<AchievementProgressResult[]> {
  const result = await client.query<ProgressRow>(
    `SELECT
        (SELECT COUNT(*) FROM quiz_results WHERE user_id = $1) AS quiz_count,
        (SELECT COALESCE(SUM(CASE WHEN (ans->>'isCorrect')::boolean THEN 1 ELSE 0 END), 0)
           FROM quiz_results qr, jsonb_array_elements(qr.answers) AS ans
          WHERE qr.user_id = $1 AND qr.category_id = 'poupanca') AS poupanca_correct,
        (SELECT COALESCE(progress, 0) FROM user_quests
          WHERE user_id = $1 AND quest_id = 'quest-read-theory') AS lessons_read,
        (SELECT streak_days FROM users WHERE id = $1) AS streak_days,
        (SELECT moedinhas FROM users WHERE id = $1) AS moedinhas`,
    [userId]
  );

  const row = result.rows[0];
  if (!row) return [];

  const values: Record<string, number> = {
    'ach-first-quiz': Math.min(1, Number(row.quiz_count)),
    'ach-streak-7': row.streak_days,
    'ach-poupanca-pro': Number(row.poupanca_correct),
    'ach-theory-scholar': row.lessons_read,
    'ach-coin-collector': row.moedinhas,
  };

  return ACHIEVEMENT_DEFINITIONS.map((definition) => ({
    id: definition.id,
    progress: values[definition.id] ?? 0,
  }));
}

// Cria as linhas de missões do usuário recém-cadastrado, começando tudo do zero.
export async function initializeUserQuests(client: PoolClient, userId: number): Promise<void> {
  for (const quest of QUEST_DEFINITIONS) {
    await client.query(
      `INSERT INTO user_quests (user_id, quest_id, progress, claimed)
       VALUES ($1, $2, 0, FALSE)
       ON CONFLICT (user_id, quest_id) DO NOTHING`,
      [userId, quest.id]
    );
  }
}

// Atualiza no banco o progresso das conquistas depois de qualquer ação do usuário.
export async function refreshAchievements(client: PoolClient, userId: number): Promise<void> {
  const progressList = await computeAchievementProgress(client, userId);

  for (const item of progressList) {
    const definition = ACHIEVEMENT_DEFINITIONS.find((entry) => entry.id === item.id);
    if (!definition) continue;

    const progress = Math.max(0, item.progress);
    const unlocked = progress >= definition.maxProgress;

    await client.query(
      `INSERT INTO user_achievements (user_id, achievement_id, progress, unlocked)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, achievement_id)
       DO UPDATE SET progress = EXCLUDED.progress, unlocked = EXCLUDED.unlocked`,
      [userId, definition.id, progress, unlocked]
    );
  }
}

// Resgata a recompensa de uma missão concluída (uma vez só por missão).
export async function claimQuest(userId: number, questId: string) {
  const definition = QUEST_DEFINITIONS.find((quest) => quest.id === questId);
  assert(definition, notFound('Missão não encontrada.'));

  return withTransaction(async (client) => {
    const current = await client.query<{ progress: number; claimed: boolean }>(
      'SELECT progress, claimed FROM user_quests WHERE user_id = $1 AND quest_id = $2 FOR UPDATE',
      [userId, questId]
    );
    // Perfis criados antes da inicialização explícita de missões não têm a linha:
    // ausência significa progresso zero, não missão inexistente.
    const row = current.rows[0] ?? { progress: 0, claimed: false };

    assert(!row.claimed, badRequest('Você já resgatou esta missão hoje.'));
    assert(
      row.progress >= definition.total,
      badRequest('Missão ainda não concluída. Continue praticando!')
    );

    await client.query(
      'UPDATE user_quests SET claimed = TRUE WHERE user_id = $1 AND quest_id = $2',
      [userId, questId]
    );

    const user = await client.query<{ xp: number }>(
      `UPDATE users
          SET moedinhas = moedinhas + $2,
              xp = xp + $3,
              level = FLOOR((xp + $3) / 150) + 1
        WHERE id = $1
        RETURNING xp`,
      [userId, definition.rewardMoedinhas, definition.rewardXp]
    );

    await refreshAchievements(client, userId);

    return {
      message: `Missão resgatada! +${definition.rewardMoedinhas} $MOEDINHAS e +${definition.rewardXp} XP.`,
      xp: user.rows[0]?.xp ?? null,
    };
  });
}

// Resgata a recompensa de uma conquista desbloqueada (uma vez só).
export async function claimAchievement(userId: number, achievementId: string) {
  const definition = ACHIEVEMENT_DEFINITIONS.find((item) => item.id === achievementId);
  assert(definition, notFound('Conquista não encontrada.'));

  return withTransaction(async (client) => {
    const current = await client.query<{ progress: number; unlocked: boolean; claimed: boolean }>(
      `SELECT progress, unlocked, claimed FROM user_achievements
        WHERE user_id = $1 AND achievement_id = $2 FOR UPDATE`,
      [userId, achievementId]
    );
    const row = current.rows[0] ?? { progress: 0, unlocked: false, claimed: false };

    assert(!row.claimed, badRequest('Você já resgatou esta conquista.'));
    assert(
      row.unlocked || row.progress >= definition.maxProgress,
      badRequest('Esta conquista ainda não foi desbloqueada.')
    );

    await client.query(
      `UPDATE user_achievements SET claimed = TRUE, unlocked = TRUE
        WHERE user_id = $1 AND achievement_id = $2`,
      [userId, achievementId]
    );

    await client.query(
      `UPDATE users
          SET moedinhas = moedinhas + $2,
              xp = xp + 50,
              level = FLOOR((xp + 50) / 150) + 1
        WHERE id = $1`,
      [userId, definition.rewardMoedinhas]
    );

    await refreshAchievements(client, userId);

    return {
      message: `Conquista "${definition.title}" resgatada! +${definition.rewardMoedinhas} $MOEDINHAS.`,
    };
  });
}

// Compra um produto da lojinha: confere o saldo, aplica o benefício,
// desconta as moedinhas e guarda o registro da compra.
export async function buyShopItem(userId: number, itemId: string) {
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  assert(item, notFound('Item não encontrado na lojinha.'));

  return withTransaction(async (client) => {
    const current = await client.query<{
      moedinhas: number;
      hearts: number;
      max_hearts: number;
    }>('SELECT moedinhas, hearts, max_hearts FROM users WHERE id = $1 FOR UPDATE', [userId]);
    const row = current.rows[0];
    assert(row, notFound('Perfil não encontrado.'));
    assert(
      row.moedinhas >= item.cost,
      badRequest('Saldo insuficiente de $MOEDINHAS para esta compra.')
    );

    const balanceAfter = row.moedinhas - item.cost;

    if (item.type === 'heart') {
      // Vida extra: sobe o teto até MAX_HEARTS e garante um coração disponível
      const nextMaxHearts = Math.min(MAX_HEARTS, row.max_hearts + 1);
      const nextHearts = Math.min(nextMaxHearts, row.hearts + 1);
      await client.query(
        'UPDATE users SET moedinhas = $2, max_hearts = $3, hearts = $4 WHERE id = $1',
        [userId, balanceAfter, nextMaxHearts, nextHearts]
      );
    } else {
      await client.query('UPDATE users SET moedinhas = $2 WHERE id = $1', [userId, balanceAfter]);
      await client.query(
        `INSERT INTO user_items (user_id, item_id, quantity) VALUES ($1, $2, 1)
         ON CONFLICT (user_id, item_id) DO UPDATE SET quantity = user_items.quantity + 1`,
        [userId, item.id]
      );
    }

    await client.query(
      `INSERT INTO shop_transactions (id, user_id, item_id, item_name, benefit, cost, balance_after)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [createId('tx'), userId, item.id, item.name, item.benefit, item.cost, balanceAfter]
    );

    await refreshAchievements(client, userId);

    return {
      message: `${item.name} adquirido! ${item.benefit} · -${item.cost} $MOEDINHAS.`,
    };
  });
}

// Usa uma dica comprada: tira 1 unidade da mochila do usuário.
// O efeito na pergunta (eliminar uma alternativa errada) acontece no quiz.
export async function useHint(userId: number) {
  return withTransaction(async (client) => {
    const current = await client.query<{ quantity: number }>(
      'SELECT quantity FROM user_items WHERE user_id = $1 AND item_id = $2 FOR UPDATE',
      [userId, HINT_ITEM_ID]
    );
    const row = current.rows[0];
    assert(
      row && row.quantity > 0,
      badRequest('Você não tem dicas disponíveis. Compre na lojinha.')
    );

    const remaining = row.quantity - 1;

    if (remaining > 0) {
      await client.query('UPDATE user_items SET quantity = $3 WHERE user_id = $1 AND item_id = $2', [
        userId,
        HINT_ITEM_ID,
        remaining,
      ]);
    } else {
      // Sem unidades restantes, a linha some para a loja mostrar "Você tem 0".
      await client.query('DELETE FROM user_items WHERE user_id = $1 AND item_id = $2', [
        userId,
        HINT_ITEM_ID,
      ]);
    }

    return {
      message:
        remaining > 0
          ? `Dica usada! Ainda restam ${remaining} na sua mochila.`
          : 'Dica usada! Você pode comprar mais na lojinha.',
      remaining,
    };
  });
}

// Enche todos os corações de uma vez, cobrando o preço fixo de recarga.
export async function refillHearts(userId: number) {
  return withTransaction(async (client) => {
    const current = await client.query<{ hearts: number; max_hearts: number; moedinhas: number }>(
      'SELECT hearts, max_hearts, moedinhas FROM users WHERE id = $1 FOR UPDATE',
      [userId]
    );
    const row = current.rows[0];
    assert(row, notFound('Perfil não encontrado.'));
    assert(row.hearts < row.max_hearts, badRequest('Suas vidas já estão completas.'));
    assert(
      row.moedinhas >= HEARTS_REFILL_COST,
      badRequest(`Você precisa de ${HEARTS_REFILL_COST} $MOEDINHAS para recarregar as vidas.`)
    );

    await client.query(
      'UPDATE users SET hearts = max_hearts, moedinhas = moedinhas - $2 WHERE id = $1',
      [userId, HEARTS_REFILL_COST]
    );

    await refreshAchievements(client, userId);

    return { message: `Vidas recarregadas! -${HEARTS_REFILL_COST} $MOEDINHAS.` };
  });
}
