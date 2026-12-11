import { query, withTransaction } from '../db/pool.js';
import { createToken, hashPassword, verifyPassword } from '../lib/auth.js';
import { assert, badRequest, conflict, unauthorized } from '../lib/errors.js';
import { initializeUserQuests, refreshAchievements } from './gamification.js';
import type { UserRow } from './state.js';

// Formato básico de email aceito no cadastro e na edição do perfil.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface RegisterInput {
  name?: string;
  email?: string;
  age?: number | string;
  password?: string;
}

interface LoginInput {
  email?: string;
  password?: string;
}

export interface AuthResult {
  token: string;
  userId: number;
}

// Cria um "crachá" de acesso (token) e guarda no banco para o usuário ficar logado.
async function createSession(userId: number): Promise<string> {
  const token = createToken();
  await query('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [token, userId]);
  return token;
}

// Cria a conta do zero: valida os dados, guarda a senha protegida e
// prepara missões e conquistas sem nenhum valor financeiro herdado.
export async function registerAccount(payload: RegisterInput): Promise<AuthResult> {
  const name = payload.name?.trim();
  const email = payload.email?.trim().toLowerCase();
  const password = payload.password ?? '';
  const age = Math.round(Number(payload.age));

  assert(name && name.length >= 2, badRequest('Informe um nome com pelo menos 2 letras.'));
  assert(email && EMAIL_REGEX.test(email), badRequest('Informe um email válido.'));
  assert(password.length >= 6, badRequest('A senha precisa ter pelo menos 6 caracteres.'));
  assert(
    Number.isFinite(age) && age >= 6 && age <= 120,
    badRequest('Informe uma idade entre 6 e 120 anos.')
  );

  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  assert(existing.rowCount === 0, conflict('Este email já está cadastrado. Faça login.'));

  const userId = await withTransaction(async (client) => {
    // Perfil novo nasce sem nenhum valor financeiro herdado: saldo, XP, nível e
    // histórico começam zerados até o usuário concluir o onboarding.
    const inserted = await client.query<{ id: number }>(
      `INSERT INTO users (name, email, age, password_hash, moedinhas, hearts, max_hearts, xp, level, streak_days)
       VALUES ($1, $2, $3, $4, 0, 5, 5, 0, 1, 0)
       RETURNING id`,
      [name, email, age, hashPassword(password)]
    );

    const id = inserted.rows[0].id;
    await initializeUserQuests(client, id);
    await refreshAchievements(client, id);
    return id;
  });

  const token = await createSession(userId);
  return { token, userId };
}

// Confere email e senha e devolve um novo crachá de acesso.
export async function loginAccount(payload: LoginInput): Promise<AuthResult> {
  const email = payload.email?.trim().toLowerCase();
  const password = payload.password ?? '';

  assert(email && EMAIL_REGEX.test(email), badRequest('Informe um email válido.'));
  assert(password.length > 0, badRequest('Informe a senha.'));

  const result = await query<UserRow & { password_hash: string }>(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );
  const user = result.rows[0];

  assert(user, unauthorized('Email ou senha incorretos.'));
  assert(verifyPassword(password, user.password_hash), unauthorized('Email ou senha incorretos.'));

  const token = await createSession(user.id);
  return { token, userId: user.id };
}

// Encerra a sessão apagando o crachá de acesso do banco.
export async function logoutAccount(token: string): Promise<void> {
  await query('DELETE FROM sessions WHERE token = $1', [token]);
}

// Descobre de quem é o crachá de acesso recebido na requisição.
export async function findSessionUser(token: string): Promise<number | null> {
  const result = await query<{ user_id: number }>(
    'SELECT user_id FROM sessions WHERE token = $1',
    [token]
  );
  return result.rows[0]?.user_id ?? null;
}

// Atualiza nome, email e idade do perfil, verificando cada campo antes de salvar.
export async function updateProfile(
  userId: number,
  payload: { name?: string; email?: string; age?: number | string }
) {
  const updates: string[] = [];
  const values: unknown[] = [];

  if (payload.name !== undefined) {
    const name = payload.name.trim();
    assert(name.length >= 2, badRequest('Informe um nome com pelo menos 2 letras.'));
    values.push(name);
    updates.push(`name = $${values.length}`);
  }

  if (payload.email !== undefined) {
    const email = payload.email.trim().toLowerCase();
    assert(EMAIL_REGEX.test(email), badRequest('Informe um email válido.'));
    const existing = await query<{ id: number }>(
      'SELECT id FROM users WHERE email = $1 AND id <> $2',
      [email, userId]
    );
    assert(existing.rowCount === 0, conflict('Este email já está em uso por outro perfil.'));
    values.push(email);
    updates.push(`email = $${values.length}`);
  }

  if (payload.age !== undefined) {
    const age = Math.round(Number(payload.age));
    assert(Number.isFinite(age) && age >= 6 && age <= 120, badRequest('Idade inválida.'));
    values.push(age);
    updates.push(`age = $${values.length}`);
  }

  if (updates.length === 0) return;

  values.push(userId);
  await query(`UPDATE users SET ${updates.join(', ')} WHERE id = $${values.length}`, values);
}
