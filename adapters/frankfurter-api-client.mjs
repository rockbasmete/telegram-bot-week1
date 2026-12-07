// ADAPTER
// Клиент Frankfurter: курсы валют без ключа.
// Не формирует текст для пользователя — только данные и коды ошибок.
// Документация: https://frankfurter.dev/
export const frankfurterApiClient = {
  url: 'https://api.frankfurter.dev/v1/latest',

  // Курс валюты currency (например 'EUR') к USD.
  // Ошибки выбрасывает с кодом в message — use case решает, что ответить пользователю.
  async getRateToUsd(currency) {
    const params = new URLSearchParams({
      base: currency,
      symbols: 'USD',
    });

    const response = await fetch(`${frankfurterApiClient.url}?${params}`);

    // fetch не бросает исключение на 404 — статус проверяем сами
    if (response.status === 404) throw new Error('CURRENCY_NOT_FOUND');
    if (!response.ok) throw new Error('FRANKFURTER_API_ERROR');

    const data = await response.json();
    const rate = data.rates?.USD;

    if (typeof rate !== 'number') throw new Error('FRANKFURTER_API_ERROR');

    return {
      currency: data.base,
      rate,
      date: data.date,
    };
  },
};
