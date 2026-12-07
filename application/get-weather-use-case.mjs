import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';

// APPLICATION
// Команда /weather <город>: текущая погода из WeatherAPI.com
export const getWeatherUseCase = {
  async execute({ chatId, city }) {
    try {
      const weather = await weatherApiClient.getCurrentWeather(city);

      const text = [
        `Погода в ${weather.city} (${weather.country}) сейчас:`,
        `🌡 Температура: ${weather.tempC}°C (ощущается как ${weather.feelsLikeC}°C)`,
        `☁️ ${weather.condition}`,
        `💧 Влажность: ${weather.humidity}%`,
        `💨 Ветер: ${weather.windKph} км/ч`,
      ].join('\n');

      await telegramApiClient.sendMessage(chatId, text);
    } catch (error) {
      if (error.message === 'CITY_NOT_FOUND') {
        await telegramApiClient.sendMessage(
          chatId,
          `Город «${city}» не найден. Проверьте написание и попробуйте ещё раз (например: /weather Минск).`,
        );
      } else if (error.message === 'NO_API_KEY') {
        await telegramApiClient.sendMessage(
          chatId,
          'Сервис погоды не настроен: не задан ключ WeatherAPI в token.mjs.',
        );
      } else {
        console.error('getWeatherUseCase:', error.message);
        await telegramApiClient.sendMessage(
          chatId,
          'Сервис погоды временно недоступен. Попробуйте позже.',
        );
      }
    }
  },
};
