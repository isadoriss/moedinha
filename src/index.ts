import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config.js';
import { migrate, pool } from './db/pool.js';
import { registerRoutes } from './routes/index.js';
import { HttpError } from './lib/errors.js';

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? 'info',
    transport: undefined,
  },
});

await app.register(cors, {
  origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(','),
  credentials: false,
});

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof HttpError) {
    reply.code(error.statusCode).send({ error: { code: error.code, message: error.message } });
    return;
  }

  const statusCode = (error as { statusCode?: number }).statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    app.log.warn({ err: error }, 'requisição inválida');
    reply.code(statusCode).send({
      error: {
        code: 'invalid_request',
        message: 'Requisição inválida. Confira os dados enviados e tente novamente.',
      },
    });
    return;
  }

  app.log.error(error);
  reply.code(500).send({
    error: { code: 'internal_error', message: 'Erro inesperado no servidor. Tente novamente.' },
  });
});

app.addHook('onClose', async () => {
  await pool.end();
});

async function bootstrap(): Promise<void> {
  await migrate();

  await registerRoutes(app);

  await app.listen({ port: config.port, host: config.host });
  app.log.info(`API Moedinha disponível em http://localhost:${config.port}`);
}

bootstrap().catch((error) => {
  app.log.error(error);
  process.exit(1);
});

const shutdown = async () => {
  await app.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
