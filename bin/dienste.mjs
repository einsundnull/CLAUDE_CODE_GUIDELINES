#!/usr/bin/env node
// dienste.mjs — Server und Emulatoren mit Kennung: wem gehören sie, leben sie noch, tote abschalten.
// Regel: ARBEITSPLATZ_UNIVERSAL.md §A7. Grund (User 2026-12-09): verwaiste Emulatoren und Server liefen stundenlang
// weiter, bremsten Klicktests und kosteten Zeit und Token; niemand wusste, zu welchem Projekt sie gehörten.
//
//   node dienste.mjs anmelden --kennung <projekt/name> --projekt <name> --zweck "<text>" --pid <n>
//                             [--port 8095,4600] [--besitzer sitzung|<pid>] [--stopp "<befehl>"]
//   node dienste.mjs abmelden --kennung <projekt/name>
//   node dienste.mjs status                   Liste: lebt / verwaist / tot, dazu bekannte Dienste ohne Kennung
//   node dienste.mjs aufraeumen [--trocken] [--still]
//
// Ein Eintrag liegt in C:\Users\pc\.claude\dienste\<kennung>.json. Besitzer = die Claude-Sitzung (erster claude.exe
// über dem Aufrufer) oder ein Prozess (z. B. der Testlauf). Startzeiten schützen vor wiederverwendeten PIDs.
// Aufräumen beendet: Einträge, deren Besitzer tot ist (samt Unterprozessen); bekannte Emulatoren und Testserver
// OHNE Kennung, deren Elternprozess tot ist. Entfernt: Einträge, deren Dienst tot ist.
// Tut NICHT: Dienste mit lebendem Besitzer beenden; Android-Emulatoren ohne Kennung beenden (nur anzeigen);
// außerhalb von Windows Prozesse lesen (dort meldet es nur die Einträge).
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DIR = join(homedir(), '.claude', 'dienste');
const LOG = join(DIR, 'aufraeumen.log');
const SAME_START_MS = 2000;

/** Bekannte Dienste, die auch ohne Kennung erkannt werden. auto = verwaist ohne Kennung darf beendet werden. */
export const ARTEN = [
  { art: 'firebase-emulatoren', re: /firebase(?:\.js)?"?\s+emulators:start/i, auto: true },
  { art: 'emulator-java', re: /\.cache[\\/]firebase[\\/]emulators[\\/]/i, auto: true },
  { art: 'functions-laufzeit', re: /functionsEmulatorRuntime/i, auto: true },
  { art: 'testserver', re: /csp-local-server\.py|-m\s+http\.server/i, auto: true },
  { art: 'android-emulator', re: /[\\/]emulator[\\/](?:emulator\.exe|qemu[\\/])/i, auto: false },
];

/** Rolle: Kennung → Dateiname. */
export function fileName(kennung) { return String(kennung).replace(/[^A-Za-z0-9._-]+/g, '_') + '.json'; }

/** Rolle: alle Prozesse (Windows) als [{pid, ppid, name, start, cmd}]; anderswo []. */
export function listProcesses() {
  if (process.platform !== 'win32') return [];
  const ps = "Get-CimInstance Win32_Process | ForEach-Object { [pscustomobject]@{pid=$_.ProcessId;ppid=$_.ParentProcessId;name=$_.Name;" +
    "start=$(if ($_.CreationDate) { [long](($_.CreationDate.ToUniversalTime() - [datetime]'1970-01-01').TotalMilliseconds) } else { 0 });cmd=$_.CommandLine} } | ConvertTo-Json -Compress";
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true, timeout: 60000 });
  try { const v = JSON.parse(r.stdout || '[]'); return Array.isArray(v) ? v : [v]; } catch { return []; }
}

const byPid = (procs) => new Map(procs.map((p) => [p.pid, p]));

/** Rolle: lebt der Prozess pid (mit derselben Startzeit, falls bekannt)? */
export function isAlive(map, pid, start) {
  const p = map.get(Number(pid));
  if (!p) return false;
  return !start || Math.abs(p.start - start) <= SAME_START_MS;
}

/** Rolle: Besitzer zu einem Prozess: der erste claude.exe darüber (die Sitzung), sonst null. */
export function findSessionOwner(map, pid) {
  let cur = map.get(Number(pid));
  for (let i = 0; cur && i < 30; i++) {
    if (/^claude(\.exe)?$/i.test(cur.name || '')) return { pid: cur.pid, start: cur.start, name: cur.name };
    const parent = map.get(cur.ppid);
    if (!parent || parent.start > cur.start + 1000) return null;   // Eltern tot oder PID neu vergeben
    cur = parent;
  }
  return null;
}

/** Rolle: Bewertung ohne Seiteneffekte — Einträge mit Zustand, dazu bekannte Dienste ohne Kennung. */
export function assess(entries, procs) {
  const map = byPid(procs);
  const children = new Map();
  for (const p of procs) { if (!children.has(p.ppid)) children.set(p.ppid, []); children.get(p.ppid).push(p.pid); }
  const covered = new Set();
  const cover = (pid) => { if (covered.has(pid)) return; covered.add(pid); for (const c of children.get(pid) || []) cover(c); };
  const rated = entries.map((e) => {
    const alive = isAlive(map, e.pid, e.pidStart);
    if (alive) cover(Number(e.pid));
    const ownerAlive = !e.besitzer || isAlive(map, e.besitzer.pid, e.besitzer.start);
    const zustand = !alive ? 'tot' : ownerAlive ? 'lebt' : 'verwaist';
    return { ...e, zustand };
  });
  const kind = (p) => ARTEN.find((a) => a.re.test(p.cmd || ''));
  const unregistered = [];
  for (const p of procs) {
    const a = kind(p);
    if (!a || covered.has(p.pid)) continue;
    const parent = map.get(p.ppid);
    if (parent && kind(parent) && parent.start <= p.start + 1000) continue;   // gehört zu einem gezählten Dienst darüber
    const orphan = !parent || parent.start > p.start + 1000;
    unregistered.push({ pid: p.pid, start: p.start, art: a.art, verwaist: orphan, beenden: orphan && a.auto, cmd: (p.cmd || '').slice(0, 140) });
  }
  return { entries: rated, unregistered };
}

export function readEntries() {
  let files = [];
  try { files = readdirSync(DIR).filter((f) => f.endsWith('.json')); } catch { return []; }
  const out = [];
  for (const f of files) { try { out.push({ ...JSON.parse(readFileSync(join(DIR, f), 'utf8')), datei: f }); } catch { /* kaputt: überspringen */ } }
  return out;
}

function killTree(pid) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  else { try { process.kill(Number(pid), 'SIGTERM'); } catch { /* weg */ } }
}

/** Rolle: Dienst eintragen. besitzer: 'sitzung' (Standard) oder eine PID. Liefert den Eintrag. */
export function register({ kennung, projekt, zweck, pid, ports = [], besitzer = 'sitzung', stopp = '' }, procs = listProcesses()) {
  if (!kennung || !pid) throw new Error('anmelden braucht --kennung und --pid');
  const map = byPid(procs);
  const self = map.get(Number(pid));
  let owner = null;
  if (besitzer === 'sitzung') owner = findSessionOwner(map, process.pid);
  else { const o = map.get(Number(besitzer)); if (o) owner = { pid: o.pid, start: o.start, name: o.name }; }
  const entry = { kennung, projekt: projekt || String(kennung).split('/')[0], zweck: zweck || '', pid: Number(pid),
    pidStart: self ? self.start : 0, ports: ports.map(Number).filter(Boolean), besitzer: owner, stopp,
    gestartet: new Date().toISOString() };
  mkdirSync(DIR, { recursive: true });
  writeFileSync(join(DIR, fileName(kennung)), JSON.stringify(entry, null, 2));
  return entry;
}

export function unregister(kennung) { rmSync(join(DIR, fileName(kennung)), { force: true }); }

/** Rolle: aufräumen. Liefert die Liste der Taten (auch bei --trocken, dann ohne sie auszuführen). */
export function sweep({ dry = false } = {}, procs = listProcesses()) {
  const { entries, unregistered } = assess(readEntries(), procs);
  const done = [];
  const mine = new Set();
  for (let p = byPid(procs).get(process.pid); p && !mine.has(p.pid); p = byPid(procs).get(p.ppid)) mine.add(p.pid);
  for (const e of entries) {
    if (e.zustand === 'tot') { done.push(`entfernt (Dienst tot): ${e.kennung}`); if (!dry) rmSync(join(DIR, e.datei), { force: true }); }
    if (e.zustand === 'verwaist' && !mine.has(e.pid)) {
      done.push(`beendet (Besitzer tot): ${e.kennung} PID ${e.pid}`);
      if (!dry) { killTree(e.pid); rmSync(join(DIR, e.datei), { force: true }); }
    }
  }
  for (const u of unregistered.filter((x) => x.beenden && !mine.has(x.pid))) {
    done.push(`beendet (ohne Kennung, Eltern tot): ${u.art} PID ${u.pid}`);
    if (!dry) killTree(u.pid);
  }
  if (!dry && done.length) {
    try { mkdirSync(DIR, { recursive: true }); appendFileSync(LOG, done.map((d) => `${new Date().toISOString()}  ${d}\n`).join('')); } catch { /* still */ }
  }
  return done;
}

function age(iso) {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return Number.isFinite(min) ? (min < 120 ? `${min} min` : `${Math.round(min / 60)} h`) : '?';
}

export function statusText(procs = listProcesses()) {
  const { entries, unregistered } = assess(readEntries(), procs);
  const lines = ['Dienste mit Kennung:'];
  if (!entries.length) lines.push('  (keine)');
  for (const e of entries) {
    const owner = e.besitzer ? `${e.besitzer.name} ${e.besitzer.pid}` : 'ohne Besitzer';
    lines.push(`  ${e.zustand.padEnd(9)} ${e.kennung}  PID ${e.pid}${e.ports.length ? '  Ports ' + e.ports.join(',') : ''}  Besitzer ${owner}  seit ${age(e.gestartet)}  — ${e.zweck}`);
  }
  lines.push('Bekannte Dienste ohne Kennung:');
  if (!unregistered.length) lines.push('  (keine)');
  for (const u of unregistered) lines.push(`  ${(u.verwaist ? 'verwaist' : 'Eltern lebt').padEnd(11)} ${u.art}  PID ${u.pid}${u.beenden ? '  (wird beim Aufräumen beendet)' : ''}  ${u.cmd}`);
  return lines.join('\n');
}

function arg(args, name) { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'anmelden') {
      const e = register({ kennung: arg(args, '--kennung'), projekt: arg(args, '--projekt'), zweck: arg(args, '--zweck'),
        pid: arg(args, '--pid'), ports: (arg(args, '--port') || '').split(',').filter(Boolean),
        besitzer: arg(args, '--besitzer') || 'sitzung', stopp: arg(args, '--stopp') || '' });
      console.log(`angemeldet: ${e.kennung} PID ${e.pid}, Besitzer ${e.besitzer ? e.besitzer.name + ' ' + e.besitzer.pid : 'keiner'}`);
    } else if (cmd === 'abmelden') {
      unregister(arg(args, '--kennung')); console.log(`abgemeldet: ${arg(args, '--kennung')}`);
    } else if (cmd === 'status') {
      console.log(statusText());
    } else if (cmd === 'aufraeumen') {
      const done = sweep({ dry: args.includes('--trocken') });
      if (!args.includes('--still')) console.log(done.length ? done.join('\n') : 'Nichts aufzuräumen.');
    } else {
      console.log('Befehle: anmelden, abmelden, status, aufraeumen (siehe Kopf der Datei).'); process.exitCode = 1;
    }
  } catch (e) { console.error('dienste: ' + e.message); process.exitCode = 1; }
}
