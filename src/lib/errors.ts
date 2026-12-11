// Erros de domínio HTTP: a classe HttpError carrega status e código para o handler global
// e os helpers badRequest/unauthorized/notFound/conflict padronizam as respostas da API.
export class HttpError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, message: string, code = 'error') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const badRequest = (message: string) => new HttpError(400, message, 'bad_request');
export const unauthorized = (message = 'Sessão expirada. Entre novamente.') =>
  new HttpError(401, message, 'unauthorized');
export const notFound = (message = 'Recurso não encontrado.') =>
  new HttpError(404, message, 'not_found');
export const conflict = (message: string) => new HttpError(409, message, 'conflict');

export function assert(
  condition: unknown,
  error: HttpError
): asserts condition {
  if (!condition) throw error;
}
