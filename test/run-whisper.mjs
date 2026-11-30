import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.wav': 'audio/wav' };

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^[/\\]+/, '');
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
const page = `http://127.0.0.1:${port}/test/whisper-harness.html`;
const chrome = spawn('google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--remote-debugging-port=9333',
  '--user-data-dir=/tmp/chrome-whisper-test',
  page
], { stdio: 'ignore' });

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function browser() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9333/json');
      const tabs = await res.json();
      const tab = tabs.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (tab) return tab.webSocketDebuggerUrl;
    } catch (err) { /* chrome is still starting */ }
    await sleep(250);
  }
  throw new Error('Chrome did not open a debugging port');
}

const wsUrl = await browser();
const ws = new WebSocket(wsUrl);
let id = 0;
const pending = new Map();
function send(method, params) {
  const call = ++id;
  ws.send(JSON.stringify({ id: call, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(call, { resolve, reject });
  });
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
await send('Runtime.enable');

const deadline = Date.now() + 240000;
let last = '';
while (Date.now() < deadline) {
  const result = await send('Runtime.evaluate', {
    expression: 'JSON.stringify({ title: document.title, out: document.getElementById("out").textContent, log: document.getElementById("log").textContent })',
    returnByValue: true
  });
  const pageState = JSON.parse(result.result.value);
  if (pageState.log !== last) {
    const fresh = pageState.log.slice(last.length);
    process.stdout.write(fresh);
    last = pageState.log;
  }
  if (pageState.title === 'DONE' || pageState.title === 'ERROR') {
    console.log('RESULT ' + pageState.out);
    chrome.kill();
    server.close();
    ws.close();
    if (pageState.title !== 'DONE' || !/[A-Za-z]{3,}/.test(pageState.out)) process.exit(1);
    process.exit(0);
  }
  await sleep(2000);
}
console.error('timed out waiting for Whisper');
chrome.kill();
server.close();
process.exit(1);
