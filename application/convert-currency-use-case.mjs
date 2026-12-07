import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { frankfurterApiClient } from '../adapters/frankfurter-api-client.mjs';

// APPLICATION
// Команда /convert <сумма> <валюта>: перевод суммы в USD по курсу Frankfurter
export const convertCurrencyUseCase = {
  async execute({ chatId, amount, currency }) {
    try {
      // Frankfurter не отдаёт пару USD→USD, курс доллара к доллару — единица
      const { rate, date } =
        currency === 'USD'
          ? { rate: 1, date: null }
          : await frankfurterApiClient.getRateToUsd(currency);

      const result = amount * rate;

      const lines = [`${amount} ${currency} = ${result.toFixed(2)} USD`, `(курс: 1 ${currency} = ${rate} USD)`];
      if (date) lines.push(`(курс на ${date} по данным Frankfurter)`);

      await telegramApiClient.sendMessage(chatId, lines.join('\n'));
    } catch (error) {
      if (error.message === 'CURRENCY_NOT_FOUND') {
        await telegramApiClient.sendMessage(
          chatId,
          `Валюта «${currency}» не найдена. Укажите код валюты из трёх букв, например EUR, GBP, JPY.`,
        );
      } else {
        console.error('convertCurrencyUseCase:', error.message);
        await telegramApiClient.sendMessage(
          chatId,
          'Сервис курсов валют временно недоступен. Попробуйте позже.',
        );
      }
    }
  },
};
