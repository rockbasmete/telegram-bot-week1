import { telegramApiClient } from '../adapters/telegram-api-client.mjs';

// APPLICATION
// Команда /start: приветствие и подсказка по командам
export const startUseCase = {
  async execute({ chatId }) {
    const text = [
      'Привет! Я бот с полезными командами.',
      '',
      'Доступные команды:',
      '/weather <город> — текущая погода в городе (например: /weather Минск)',
      '/convert <сумма> <валюта> — перевод суммы в доллары USD (например: /convert 100 EUR)',
      '/catfact — случайный факт о кошках 🐱',
      '/start — показать эту подсказку',
    ].join('\n');

    await telegramApiClient.sendMessage(chatId, text);
  },
};
