# Домашнее задание №1 — бот с командами /weather и /convert

Telegram-бот на Node.js + Hono (webhook через туннель), продолжение эхо-бота из уроков (папка `07-hono-simple-backend`).

## Команды

| Команда | Что делает |
|---|---|
| `/start` | приветствие и список команд |
| `/weather <город>` | текущая погода в городе из [WeatherAPI.com](https://www.weatherapi.com) |
| `/convert <сумма> <валюта>` | перевод суммы в USD по курсу [Frankfurter](https://frankfurter.dev) |
| `/catfact` ⭐ | случайный факт о кошках из [catfact.ninja](https://catfact.ninja) |

### Команда со звёздочкой ⭐: `/catfact`

Дополнительная команда `/catfact` присылает случайный факт о кошках на английском. Она использует бесплатный API [catfact.ninja](https://catfact.ninja), который не требует ключа — `GET https://catfact.ninja/fact` возвращает JSON вида `{"fact": "...", "length": ...}`. Команда сделана по тому же пути, что остальные: адаптер `cat-fact-api-client.mjs`, use case `get-cat-fact-use-case.mjs`, ветка в диспетчере команд, подсказка в `/start` и обработка ошибок. Зачем она нужна: быстро проверить, что бот отвечает на команды, и как пример добавления новой команды от и до.

## Запуск

```bash
npm install
npm run dev    # туннель localtunnel + сервер с webhook, как на уроках
```

### Если api.telegram.org недоступен из вашей сети

Симптом: при старте `[TypeError: fetch failed]` / `ConnectTimeoutError` на `api.telegram.org:443`, при этом остальной интернет работает. Это означает, что доступ к Telegram Bot API блокируется на уровне сети (провайдер, корпоративный файрвол или выключенный VPN) — Telegram-клиент при этом может работать, потому что ходит через свои прокси.

Проверить доступ можно так: `curl --max-time 15 https://api.telegram.org` (ожидаем ответ, не таймаут).

Что делать:

1. Включить системный VPN или сменить сеть и перезапустить `npm run dev`.
2. Либо задать прокси для бота через переменную окружения — все запросы (Telegram, погода, курсы) пойдут через него:

```bash
HTTPS_PROXY=http://127.0.0.1:8080 npm run dev   # порт вашего локального прокси
```

Сам сервер при недоступном API не падает: он логирует ошибку и продолжает работать, но без `setWebhook` бот не получает апдейты — после восстановления доступа перезапустите `npm run dev`.

Секреты лежат в `token.mjs` в корне репозитория (файл в `.gitignore`, в git не попадает):

```js
export const TOKEN = '...';            // токен бота от @BotFather
export const WEBHOOK_SECRET = '...';   // секрет webhook
export const WEATHER_API_KEY = '...';  // ключ WeatherAPI.com (бесплатный, получить при регистрации)
```

## Архитектура

Та же трёхслойная структура, что в уроках: `presentation → application → adapters`.

```
adapters/
  telegram-api-client.mjs       — клиент Telegram Bot API
  weather-api-client.mjs        — клиент WeatherAPI.com (погода)
  frankfurter-api-client.mjs    — клиент Frankfurter (курсы валют)
  cat-fact-api-client.mjs       — клиент catfact.ninja (⭐)
application/
  handle-message-use-case.mjs   — диспетчер команд: разбирает текст и вызывает нужный use case
  start-use-case.mjs            — /start
  get-weather-use-case.mjs      — /weather <город>
  convert-currency-use-case.mjs — /convert <сумма> <валюта>
  get-cat-fact-use-case.mjs     — /catfact (⭐)
presentation/
  app.mjs                       — сборка Hono-приложения
  telegram-webhook.router.mjs   — POST /telegram/webhook: проверка секрета, вызов диспетчера
  json-pretty.mjs               — форматированные JSON-ответы
```

Адаптеры только ходят во внешние API и возвращают данные (ошибки — с кодом в `message`); текст для пользователя формируют use case'ы. На любой некорректный ввод (нет аргументов, сумма не число, город или валюта не найдены, неизвестная команда) и на сбой внешнего API бот отвечает понятным сообщением и не падает.

## C4-диаграммы

В `docs/c4` обновлены все четыре диаграммы: на диаграмме компонентов добавлены новые use case'ы и адаптеры, на диаграммах контекста и контейнеров — внешние системы WeatherAPI.com, Frankfurter и catfact.ninja. Рендер: `python docs/c4/render.py docs/c4/*.puml`.

## Скриншот диалога с ботом

![Диалог с ботом: /start, /weather и /convert](docs/screenshot.png)

> TODO перед сдачей: заменить на реальный скриншот диалога с ботом (команды `/start`, `/weather <город>`, `/convert <сумма> <валюта>` с ответами). Скриншот снимается в клиенте Telegram после локального запуска `npm run dev`.
