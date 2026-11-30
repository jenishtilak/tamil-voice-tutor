import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const micFile = '/tmp/jfk-mic.wav';
execFileSync('ffmpeg', [
  '-y', '-i', join(root, 'test/fixtures/jfk-short.wav'),
  '-ar', '48000', '-ac', '2', micFile
], { stdio: 'ignore' });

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
const page = `http://127.0.0.1:${port}/test/mic-harness.html`;
const chrome = spawn('google-chrome', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--use-fake-ui-for-media-stream',
  '--use-fake-device-for-media-stream',
  '--use-file-for-fake-audio-capture=' + micFile,
  '--autoplay-policy=no-user-gesture-required',
  '--remote-debugging-port=9334',
  '--user-agent=Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  '--user-data-dir=/tmp/chrome-mic-test',
  page
], { stdio: 'ignore' });

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function browser() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9334/json');
      const tabs = await res.json();
      const tab = tabs.find((item) => item.type === 'page' && item.webSocketDebuggerUrl);
      if (tab) return tab.webSocketDebuggerUrl;
    } catch (err) { /* chrome is still starting */ }
    await sleep(250);
  }
  throw new Error('Chrome did not open a debugging port');
}

const ws = new WebSocket(await browser());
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
console.log('page attached');

const deadline = Date.now() + 240000;
let last = '';
while (Date.now() < deadline) {
  const result = await send('Runtime.evaluate', {
    expression: 'JSON.stringify({ title: document.title, out: document.getElementById("out").textContent, log: document.getElementById("log").textContent, clicked: document.body.dataset.clicked || "" })',
    returnByValue: true
  });
  const pageState = JSON.parse(result.result.value);
  if (!pageState.clicked) {
    await send('Runtime.evaluate', { expression: 'document.getElementById("go") && document.getElementById("go").click(); document.body.dataset.clicked="1"', returnByValue: true });
  }
  if (pageState.log !== last) {
    process.stdout.write(pageState.log.slice(last.length));
    last = pageState.log;
  }
  if (pageState.title === 'DONE' || pageState.title === 'ERROR') {
    console.log('RESULT ' + pageState.out);
    chrome.kill();
    server.close();
    ws.close();
    if (pageState.title !== 'DONE' || !/[A-Za-z]{3,}/.test(pageState.out)) process.exit(1);
    if (pageState.log.indexOf('transcribe requested ready=false queued') === -1) process.exit(1);
    if (pageState.log.indexOf('transcribe processing queued') === -1) process.exit(1);
    if (pageState.log.indexOf('whisper-tiny') === -1) process.exit(1);
    process.exit(0);
  }
  await sleep(2000);
}
console.error('timed out');
chrome.kill();
server.close();
process.exit(1);
