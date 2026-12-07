import { serve } from '@hono/node-server';

import { createApp } from './presentation/app.mjs';
import { telegramApiClient } from './adapters/telegram-api-client.mjs';
// Публичный HTTPS-адрес приходит извне (dev.mjs подставляет адрес туннеля)
const WEBHOOK_URL = process.env.WEBHOOK_URL;

const PORT = Number(process.env.PORT) || 3000;

const app = createApp();

serve({ fetch: app.fetch, port: PORT }, async (info) => {
  console.log(`Сервер запущен: http://localhost:${info.port}`);

  try {
    const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
    console.log('setWebhook:', result);
  } catch (error) {
    console.error('Не удалось зарегистрировать webhook:', error.message);
    console.error('Похоже, api.telegram.org недоступен из этой сети — проверьте VPN/сеть.');
    console.error('Без webhook бот не получает апдейты; после восстановления доступа перезапустите npm run dev.');
  }
});
