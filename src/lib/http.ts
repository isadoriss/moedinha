// Utilitários de requisição Fastify: extrai o bearer token do header Authorization
// e resolve o usuário da sessão (requireUserId lança 401 quando não há sessão válida).
import type { FastifyRequest } from 'fastify';
import { findSessionUser } from '../services/auth.js';
import { unauthorized } from './errors.js';

export function bearerToken(request: FastifyRequest): string {
  const header = request.headers.authorization ?? '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

export async function requireUserId(request: FastifyRequest): Promise<number> {
  const token = bearerToken(request);
  if (!token) throw unauthorized('Faça login para continuar.');

  const userId = await findSessionUser(token);
  if (!userId) throw unauthorized('Sessão expirada. Entre novamente.');

  return userId;
}
