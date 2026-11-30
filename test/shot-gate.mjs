import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = '/opt/cursor/artifacts';
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav'
};
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^[/\\]+/, '') || 'index.html';
  const file = join(root, rel);
  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end();
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch (err) {
    res.writeHead(404);
    res.end(String(err));
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const chrome = spawn('google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--window-size=390,844',
  '--remote-debugging-port=9335',
  '--user-data-dir=/tmp/chrome-gate-shot',
  `http://127.0.0.1:${port}/?whisper=1`
], { stdio: 'ignore' });

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
async function browser() {
  for (let i = 0; i < 40; i++) {
    try {
      const tabs = await (await fetch('http://127.0.0.1:9335/json')).json();
      const tab = tabs.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (tab) return tab.webSocketDebuggerUrl;
    } catch (err) {}
    await sleep(250);
  }
  throw new Error('no tab');
}
const ws = new WebSocket(await browser());
let id = 0;
const pending = new Map();
function send(method, params) {
  const call = ++id;
  ws.send(JSON.stringify({ id: call, method, params }));
  return new Promise((resolve, reject) => pending.set(call, { resolve, reject }));
}
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (!msg.id || !pending.has(msg.id)) return;
  const waiter = pending.get(msg.id);
  pending.delete(msg.id);
  if (msg.error) waiter.reject(new Error(msg.error.message || 'cdp'));
  else waiter.resolve(msg.result);
});
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve);
  ws.addEventListener('error', reject);
});
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await mkdir(outDir, { recursive: true });

async function shot(name) {
  const pic = await send('Page.captureScreenshot', { format: 'png' });
  const file = join(outDir, name);
  await writeFile(file, Buffer.from(pic.data, 'base64'));
  console.log(file);
}

await sleep(2500);
await shot('whisper-loading.png');
const deadline = Date.now() + 120000;
while (Date.now() < deadline) {
  const result = await send('Runtime.evaluate', {
    expression: 'document.body.innerText.includes("Ready / தயார்") ? "ready" : "loading"',
    returnByValue: true
  });
  if (result.result.value === 'ready') break;
  await sleep(1500);
}
await shot('whisper-ready.png');
chrome.kill();
server.close();
ws.close();
