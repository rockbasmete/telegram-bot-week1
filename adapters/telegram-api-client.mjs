import { TOKEN, WEBHOOK_SECRET } from '../token.mjs';
import { setGlobalDispatcher, ProxyAgent } from 'undici';

// Если api.telegram.org недоступен из сети напрямую, задайте HTTPS_PROXY —
// все запросы бота пойдут через этот прокси (например, локальный прокси VPN-клиента).
if (process.env.HTTPS_PROXY) {
  setGlobalDispatcher(new ProxyAgent(process.env.HTTPS_PROXY));
  console.log(`Запросы идут через HTTPS_PROXY: ${process.env.HTTPS_PROXY}`);
}

// ADAPTER
// Клиент Telegram Bot API
export const telegramApiClient = {
  url: `https://api.telegram.org/bot${TOKEN}`,

  async getUpdates(offset) {
    const response = await fetch(`${telegramApiClient.url}/getUpdates?offset=${offset}`);
    const data = await response.json();

    if (!data.ok) {
      console.error('Ошибка API:', data.description);
      return [];
    }

    return data.result;
  },

  async sendMessage(chatId, text) {
    const response = await fetch(`${telegramApiClient.url}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data = await response.json();

    if (!data.ok) {
      console.error('Не удалось отправить сообщение:', data.description);
    }
  },

  async setWebhook(webhookUrl) {
    if (!webhookUrl) {
      console.log('WEBHOOK_URL не задан — setWebhook пропущен');
      return;
    }

    const response = await fetch(`${telegramApiClient.url}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webhookUrl, secret_token: WEBHOOK_SECRET }),
      });
    return await response.json()
  }
};
