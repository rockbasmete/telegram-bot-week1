import { Hono } from 'hono';

import { WEBHOOK_SECRET } from '../token.mjs';
import { jsonPretty } from './json-pretty.mjs';
import { handleMessageUseCase } from '../application/handle-message-use-case.mjs';

// Под-роутер Hono — аналог express.Router для декомпозиции маршрутов
export const telegramWebhookRouter = new Hono();

telegramWebhookRouter.post('/webhook', async (c) => {
  // Telegram присылает наш секрет в этом заголовке — проверяем, что запрос действительно от Telegram
  const secret = c.req.header('x-telegram-bot-api-secret-token');
  if (secret !== WEBHOOK_SECRET) {
    console.log('webhook: неверный или отсутствующий секрет, запрос отклонён');
    return jsonPretty(c, { error: 'Forbidden' }, 403);
  }

  const update = await c.req.json();
  console.log('webhook:', JSON.stringify(update, null, 2));
  await handleMessageUseCase.execute({
    id: update.message?.chat.id,
    text: update.message?.text,
  });
  return c.json({});
});
