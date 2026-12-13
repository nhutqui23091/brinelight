// Takes the game's screenshots: opens each scene of shots.json (?shot=...&seed=...) in headless
// Chrome at 1280x720 over the DevTools protocol, waits for the scene to say it is ready, and saves
// a JPEG under 256 KiB into screenshots/. The game must be served first: node serve.ts --port 8137
// Run: node tools/capture.mjs [chrome path] [port]

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const chrome = process.argv[2] ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const gamePort = Number(process.argv[3] ?? 8137);
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const MAX_BYTES = 250 * 1024;
const debugPort = 9333;
const profile = join(tmpdir(), `brinelight-capture-${Date.now()}`);

const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, '--window-size=1280,720', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function devtools() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
      if (res.ok) return res.json();
    } catch {
      // Chrome still starting
    }
    await sleep(200);
  }
  throw new Error('Chrome did not open its DevTools port');
}

const target = await devtools();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => ws.addEventListener('open', resolve));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
  ws.send(JSON.stringify({ id, method, params }));
});

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
mkdirSync(join(root, 'screenshots'), { recursive: true });
for (const shot of shots) {
  await send('Page.navigate', { url: `http://localhost:${gamePort}/${shot.query}` });
  for (let i = 0; i < 100; i += 1) {
    await sleep(100);
    const r = await send('Runtime.evaluate', { expression: 'document.body && document.body.dataset.ready === "1"', returnByValue: true });
    if (r.result.value) break;
  }
  await sleep(600);
  let quality = 92;
  let data;
  do {
    ({ data } = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 } }));
    quality -= 4;
  } while (Buffer.from(data, 'base64').length > MAX_BYTES && quality > 40);
  writeFileSync(join(root, 'screenshots', shot.name), Buffer.from(data, 'base64'));
  console.log(`${shot.name}: ${Buffer.from(data, 'base64').length} bytes at quality ${quality + 4}`);
}
ws.close();
proc.kill();
await sleep(500);
try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
