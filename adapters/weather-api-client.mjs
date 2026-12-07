import { WEATHER_API_KEY } from '../token.mjs';

// ADAPTER
// Клиент WeatherAPI.com: ходит во внешний API и возвращает данные.
// Не формирует текст для пользователя — только сырые данные и коды ошибок.
// Документация: https://www.weatherapi.com/docs/
export const weatherApiClient = {
  url: 'https://api.weatherapi.com/v1/current.json',
  apiKey: WEATHER_API_KEY,

  // Возвращает погоду узким объектом.
  // Ошибки выбрасывает с кодом в message — use case решает, что ответить пользователю.
  async getCurrentWeather(city) {
    if (!weatherApiClient.apiKey) {
      throw new Error('NO_API_KEY');
    }

    const params = new URLSearchParams({
      key: weatherApiClient.apiKey,
      q: city,
      aqi: 'no',
    });

    const response = await fetch(`${weatherApiClient.url}?${params}`);
    const data = await response.json();

    // fetch не бросает исключение на 404/503 — статус проверяем сами
    if (!response.ok) {
      const code = data.error?.code;
      // 1006 — "No matching location found"
      if (code === 1006) throw new Error('CITY_NOT_FOUND');
      throw new Error('WEATHER_API_ERROR');
    }

    return {
      city: data.location.name,
      country: data.location.country,
      tempC: data.current.temp_c,
      feelsLikeC: data.current.feelslike_c,
      condition: data.current.condition.text,
      humidity: data.current.humidity,
      windKph: data.current.wind_kph,
    };
  },
};
