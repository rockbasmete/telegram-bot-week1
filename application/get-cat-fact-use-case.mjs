import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { catFactApiClient } from '../adapters/cat-fact-api-client.mjs';

// APPLICATION
// Команда /catfact (задание со звёздочкой ⭐): случайный факт о кошках
export const getCatFactUseCase = {
  async execute({ chatId }) {
    try {
      const { fact } = await catFactApiClient.getFact();

      await telegramApiClient.sendMessage(chatId, `🐱 ${fact}`);
    } catch (error) {
      console.error('getCatFactUseCase:', error.message);
      await telegramApiClient.sendMessage(
        chatId,
        'Сервис кото-фактов временно недоступен. Попробуйте позже.',
      );
    }
  },
};
