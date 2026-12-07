import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { startUseCase } from './start-use-case.mjs';
import { getWeatherUseCase } from './get-weather-use-case.mjs';
import { convertCurrencyUseCase } from './convert-currency-use-case.mjs';
import { getCatFactUseCase } from './get-cat-fact-use-case.mjs';

// APPLICATION
// Диспетчер команд: разбирает текст сообщения и вызывает нужный use case.
// Любой некорректный ввод даёт пользователю понятное сообщение — бот не молчит.
export const handleMessageUseCase = {
  async execute(message) {
    if (!message?.id || !message?.text) return;

    const chatId = message.id;
    const [command, ...args] = message.text.trim().split(/\s+/);

    try {
      if (command === '/start') {
        await startUseCase.execute({ chatId });
        return;
      }

      if (command === '/weather') {
        if (args.length === 0) {
          await telegramApiClient.sendMessage(
            chatId,
            'Укажите город: /weather <город>. Например: /weather Минск',
          );
          return;
        }
        await getWeatherUseCase.execute({ chatId, city: args.join(' ') });
        return;
      }

      if (command === '/convert') {
        if (args.length !== 2) {
          await telegramApiClient.sendMessage(
            chatId,
            'Укажите сумму и валюту: /convert <сумма> <валюта>. Например: /convert 100 EUR',
          );
          return;
        }

        const amount = Number(args[0].replace(',', '.'));
        if (!Number.isFinite(amount)) {
          await telegramApiClient.sendMessage(
            chatId,
            `«${args[0]}» — не число. Укажите сумму, например: /convert 100 EUR`,
          );
          return;
        }

        const currency = args[1].toUpperCase();
        await convertCurrencyUseCase.execute({ chatId, amount, currency });
        return;
      }

      if (command === '/catfact') {
        await getCatFactUseCase.execute({ chatId });
        return;
      }

      // Неизвестная команда или обычный текст — подсказываем команды
      await telegramApiClient.sendMessage(
        chatId,
        'Я понимаю только команды. Напишите /start, чтобы увидеть список.',
      );
    } catch (error) {
      console.error('handleMessageUseCase:', error);
      await telegramApiClient.sendMessage(
        chatId,
        'Что-то пошло не так. Попробуйте позже.',
      );
    }
  },
};
