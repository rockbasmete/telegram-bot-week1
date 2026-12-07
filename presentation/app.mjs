import { Hono } from 'hono';

import { jsonPretty } from './json-pretty.mjs';
import { telegramWebhookRouter } from './telegram-webhook.router.mjs';

// Сборка HTTP-приложения: монтирование роутеров и обработчиков верхнего уровня
export function createApp() {
  const app = new Hono();

  app.route('/telegram', telegramWebhookRouter);

  app.notFound((c) => jsonPretty(c, { error: 'Not Found' }, 404));

  return app;
}
