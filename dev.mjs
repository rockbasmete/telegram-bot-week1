import { spawn } from 'node:child_process';

// Конфигурация
const PORT = Number(process.env.PORT) || 3000;
const WEBHOOK_PATH = '/telegram/webhook';
const TUNNEL_RESTART_DELAY_MS = 3000;

let tunnel = null;
let server = null;
let tunnelUrl = null;
let stopping = false;

// ---------- Сервер ----------

function startServer() {
  stopServer();

  const webhookUrl = tunnelUrl + WEBHOOK_PATH;
  console.log(`[server] Запуск с WEBHOOK_URL=${webhookUrl}`);

  server = spawn('node', ['index.mjs'], {
    env: { ...process.env, WEBHOOK_URL: webhookUrl },
    stdio: 'inherit',
  });

  server.on('exit', (code) => {
    server = null;
    if (!stopping) {
      console.log(`[server] Завершился с кодом ${code}`);
    }
  });
}

function stopServer() {
  if (server) {
    server.kill('SIGTERM');
    server = null;
  }
}

// ---------- Туннель ----------

function startTunnel() {
  console.log('[tunnel] Запуск localtunnel...');

  tunnel = spawn('npx', ['--yes', 'localtunnel', '--port', String(PORT)]);

  tunnel.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    process.stdout.write(`[tunnel] ${text}`);

    const match = text.match(/your url is:\s*(https:\/\/\S+)/);
    if (match && match[1] !== tunnelUrl) {
      tunnelUrl = match[1];
      console.log(`[tunnel] Адрес: ${tunnelUrl}`);
      startServer();
    }
  });

  tunnel.stderr.on('data', (chunk) => {
    process.stderr.write(`[tunnel] ${chunk.toString()}`);
  });

  tunnel.on('exit', (code) => {
    tunnel = null;
    if (stopping) return;

    console.log(`[tunnel] Завершился с кодом ${code}. Перезапуск через ${TUNNEL_RESTART_DELAY_MS / 1000} с...`);
    setTimeout(startTunnel, TUNNEL_RESTART_DELAY_MS);
  });
}

// ---------- Корректное завершение по Ctrl+C ----------

function shutdown() {
  stopping = true;
  console.log('\nОстановка сервера и туннеля...');
  stopServer();
  if (tunnel) tunnel.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startTunnel();
