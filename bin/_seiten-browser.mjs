// _seiten-browser.mjs — gemeinsamer Baustein der Browser-Prüfungen (fouc-wache, sicht-wache).
// Eine Quelle für: Seiten im Projekt finden, kleinen Webserver starten, Chrome ohne Fenster steuern (DevTools-Protokoll),
// Ausnahmen mit Grund lesen und die Funde gegen eine Baseline (Ratsche, wird nur kleiner) auswerten.
// Entstanden 2026-12-18 beim Bau von sicht-wache (vorher stand der Code nur in fouc-wache).
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, rmSync, mkdtempSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const OHNE_STD = /(^|\/)(node_modules|\.git|\.vercel|\.firebase|graphify-out|Legacy|legacy|Related Projekts|mockups|sources|Guidelines|doc|docs|bin|tools|test|tests|coverage|dist-test|functions|assets\/audit-prompts|Übungen Ideen)(\/|$)/;

export function walk(root, ohneExtra, dir = root, out = []) {
  for (const n of readdirSync(dir)) {
    const abs = path.join(dir, n);
    const rel = path.relative(root, abs).split(path.sep).join('/');
    if (OHNE_STD.test(rel) || (ohneExtra && ohneExtra.test(rel))) continue;
    let st; try { st = statSync(abs); } catch { continue; }
    if (st.isDirectory()) walk(root, ohneExtra, abs, out); else out.push(rel);
  }
  return out;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

export function serve(root) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    let abs = path.join(root, p);
    if (!existsSync(abs) && existsSync(abs + '.html')) abs += '.html'; // saubere URLs (Vercel/Firebase cleanUrls)
    if (!abs.startsWith(root) || !existsSync(abs) || statSync(abs).isDirectory()) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(abs));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

function chromePath() {
  const c = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const x of c) if (x && existsSync(x)) return x;
  throw new Error('Chrome nicht gefunden (CHROME_PATH setzen)');
}

// Chrome ohne Fenster, frisches Profil. Liefert send(method, params, sessionId), listeners (Ereignisse), close().
export async function launch(name = 'seiten-browser', fenster = '1280,900') {
  const profile = mkdtempSync(path.join(os.tmpdir(), name + '-profile-'));
  const proc = spawn(chromePath(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-extensions', '--window-size=' + fenster],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, fail) => {
    let buf = ''; const t = setTimeout(() => fail(new Error('Chrome startet nicht')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf); if (m) { clearTimeout(t); ok(m[1]); } });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
  let id = 0; const wait = new Map(); const listeners = new Set();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && wait.has(msg.id)) { const w = wait.get(msg.id); wait.delete(msg.id); msg.error ? w.fail(new Error(msg.error.message)) : w.ok(msg.result); } else for (const l of listeners) l(msg);
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, fail) => { const i = ++id; wait.set(i, { ok, fail }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const close = async () => {
    try { await send('Browser.close'); } catch { /* schon zu */ }
    await new Promise((ok) => { proc.once('exit', ok); setTimeout(ok, 3000); });
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* Windows hält Dateien kurz fest */ }
  };
  return { send, listeners, close };
}

// <root>/<name>.allow.txt   Zeile: REGEL | schlüssel  # Grund   (Schlüssel mit * am Ende = Präfix)
export function ausnahmen(root, name) {
  const d = path.join(root, name + '.allow.txt'); if (!existsSync(d)) return [];
  return readFileSync(d, 'utf8').split('\n').map((z) => z.trim()).filter((z) => z && !z.startsWith('#')).map((z) => {
    const [teil, grund] = z.split(/\s+#\s*/); const regel = teil.split('|')[0].trim(); const key = teil.slice(teil.indexOf('|') + 1).trim();
    return { regel, key, grund: (grund || '').trim() };
  });
}

// Funde [{regel, key, text}] gegen Ausnahmen und Baseline auswerten; beendet den Prozess (0 ok, 1 neue Fehler, 2 Bedienfehler).
export function auswerten({ name, root, funde, warn = new Set(), args = [] }) {
  const has = (n) => args.includes(n);
  const allow = ausnahmen(root, name);
  const ohneGrund = allow.filter((a) => !a.grund);
  if (ohneGrund.length) { console.log(`${name}: Ausnahme ohne Grund: ` + ohneGrund.map((a) => a.regel + ' | ' + a.key).join(', ')); process.exit(2); }
  const id = (f) => f.regel + '|' + f.key;
  const echt = funde.filter((f) => !allow.some((a) => a.regel === f.regel && (a.key === f.key || (a.key.endsWith('*') && f.key.startsWith(a.key.slice(0, -1))))));
  const fehler = echt.filter((f) => !warn.has(f.regel)); const wl = echt.filter((f) => warn.has(f.regel));
  const baseP = path.join(root, name + '.baseline.json');
  if (has('--baseline-schreiben')) { writeFileSync(baseP, JSON.stringify([...new Set(fehler.map(id))].sort(), null, 1) + '\n'); console.log(`${name}: Baseline geschrieben (${fehler.length} Altfunde).`); process.exit(0); }
  const base = new Set(existsSync(baseP) ? JSON.parse(readFileSync(baseP, 'utf8')) : []);
  const neu = fehler.filter((f) => !base.has(id(f)));
  if (has('--json')) { console.log(JSON.stringify({ neu, alt: fehler.filter((f) => base.has(id(f))), warn: wl }, null, 1)); process.exit(neu.length ? 1 : 0); }
  for (const f of (has('--alt') ? fehler : neu)) console.log(`  F ${f.regel.padEnd(13)} ${f.text}${base.has(id(f)) ? '  (Altbestand)' : ''}`);
  for (const f of wl) console.log(`  W ${f.regel.padEnd(13)} ${f.text}`);
  const weg = [...base].filter((b) => !fehler.some((f) => id(f) === b));
  if (weg.length) console.log(`${name}: ${weg.length} Altfunde behoben -> --baseline-schreiben`);
  console.log(`${name}: ${neu.length ? 'FEHLER' : 'ok'} — neu ${neu.length}, Altbestand ${fehler.length - neu.length}, Warnungen ${wl.length}`);
  process.exit(neu.length ? 1 : 0);
}
