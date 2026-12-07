// ADAPTER
// Клиент catfact.ninja: случайный факт о кошках, бесплатный API без ключа.
// Не формирует текст для пользователя — только данные и коды ошибок.
// https://catfact.ninja/
export const catFactApiClient = {
  url: 'https://catfact.ninja/fact',

  // Возвращает { fact } или бросает ошибку с кодом в message.
  async getFact() {
    const response = await fetch(catFactApiClient.url);

    // fetch не бросает исключение на 404/503 — статус проверяем сами
    if (!response.ok) throw new Error('CATFACT_API_ERROR');

    const data = await response.json();

    if (!data.fact) throw new Error('CATFACT_API_ERROR');

    return { fact: data.fact };
  },
};
