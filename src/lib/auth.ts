// Primitivas de autenticação do backend: hash e verificação de senha com scrypt,
// geração de tokens de sessão/IDs e cálculo de nível a partir do XP.
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;

  const derived = scryptSync(password, salt, KEY_LENGTH);
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== derived.length) return false;

  return timingSafeEqual(derived, expected);
}

export const createToken = (): string => randomBytes(24).toString('hex');

export const createId = (prefix: string): string => `${prefix}-${randomUUID()}`;

export function levelFromXp(xp: number): number {
  return Math.floor(xp / 150) + 1;
}
