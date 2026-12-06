#!/usr/bin/env node
// zeichen-wache.mjs — findet Zeichen- und Syntaxfehler, BEVOR ein Test, Klicktest, Commit oder Befehl daran abbricht.
// Regel: WEB_GUIDELINES_UNIVERSAL.md §36. Entstanden 2026-12-06 (myLangSite, doc/Task_2026-12-06_Zeichen-Wache-und-Audit.txt):
//   Der User wollte sicher sein, dass Windows-Zeichen, fehlende Kommas, falsche Zeilenenden oder typografische Zeichen
//   nie wieder erst als rätselhafter Abbruch mitten in einem langen Lauf auffallen.
//
// AUFRUF (im Projekt-Root oder mit --root):
//   node <guidelines>/bin/zeichen-wache.mjs --alle             alle Dateien, die git kennt (auch neue, nicht ignorierte)
//   node <guidelines>/bin/zeichen-wache.mjs --geaendert        nur geänderte/neue Dateien
//   node <guidelines>/bin/zeichen-wache.mjs --gestaged         nur die für den Commit vorgemerkten Dateien,
//                                                               und zwar ihr vorgemerkter Inhalt (Index), nicht der Arbeitsstand
//   node <guidelines>/bin/zeichen-wache.mjs --dateien a.js,b.sh
//   Optionen: --json · --still (nur Zusammenfassung + Fehler) · --warnungen (auch Warnungen einzeln zeigen)
//             --rot (Selbstprobe: jede Regel muss an einem Beispiel feuern, ein gutes Beispiel muss schweigen)
//   Hooks (Claude Code; eingetragen von bin/hook-eintragen.mjs):
//             --hook         PostToolUse Edit|Write|MultiEdit: prüft die geänderte Datei, Exit 2 = Meldung an Claude
//             --hook-befehl  PreToolUse Bash|PowerShell: prüft den Befehl, Exit 2 = Befehl wird NICHT ausgeführt
//   Exit: 0 = keine Fehler (Warnungen erlaubt) · 1 = Fehler · 2 = Bedienfehler
//
// REGELN (F = Fehler, W = Warnung)
//   Z-UTF8      F  Datei ist kein gültiges UTF-8 (z. B. in Windows-1252 gespeichert: ä als 0xE4)
//   Z-MOJI      F  doppelt kodiertes UTF-8 (z. B. „ä“ erscheint als A-Tilde + Viertel-Zeichen) — Datei einmal falsch gelesen und gespeichert
//   Z-BOM       F  BOM am Anfang von sh/json/js/py/yml/html/css (bricht Shebang, JSON.parse, manche Parser)
//   Z-PS1-BOM   F  .ps1 mit Nicht-ASCII ohne BOM — Windows PowerShell 5.1 liest sie als ANSI, Umlaute werden Müll
//   Z-BAT-UTF8  W  .bat/.cmd mit Nicht-ASCII ohne „chcp 65001“ — cmd zeigt Müll
//   Z-UNSICHTBAR F unsichtbare Zeichen (U+200B–U+200D, U+2060, U+FEFF mitten im Text, U+00AD) im Code
//   Z-BIDI      F  Richtungs-Steuerzeichen (U+202A–U+202E, U+2066–U+2069) — Code liest sich anders, als er läuft
//   Z-STEUER    F  Steuerzeichen außer Tab/Zeilenende (z. B. 0x00, 0x1B)
//   Z-CR        F  einzelnes CR ohne LF (alter Mac-Zeilenumbruch, entsteht beim Kopieren aus Windows-Programmen)
//   Z-CRLF-SH   F  CRLF in einem Shell-Skript (bash: „$'\r': command not found“) — Abhilfe .gitattributes „eol=lf“
//   Z-GEMISCHT  W  CRLF und LF gemischt in einer Datei
//   Z-NBSP-SH   F  geschütztes Leerzeichen (U+00A0/U+202F) in sh/bat/ps1/yml außerhalb eines Kommentars
//   Z-STRICH-SH F  typografischer Strich als Option („–force“ statt „--force“) in sh/bat/yml
//   Z-YAML-TAB  F  Tab am Zeilenanfang in YAML
//   Z-JS        F  JS/MJS/CJS (und <script> in HTML) parst nicht — fehlendes Komma, Klammer, typografisches Zeichen
//   Z-JSON      F  JSON parst nicht (tsconfig/jsconfig/.jsonc/.vscode: Kommentare und Endkommas erlaubt)
//   Z-CSS       F  CSS (und <style> in HTML): Klammern { } unausgeglichen
//   Z-CSS-NEST  W  Regel steckt in einer Regel (nicht in @media o. ä., ohne „&“): meist fehlt davor eine }, die eine
//                  überzählige } weiter hinten ausgleicht — die Klammerzahl allein sieht das nicht
//   Z-PY        F  Python kompiliert nicht (ein Prozess für alle Dateien)
//   Z-SH        F  bash -n meldet einen Syntaxfehler (Git Bash unter Windows)
//   Z-PS1       F  PowerShell-Parser meldet einen Fehler (ein Prozess für alle Dateien)
//   Doku (.md/.txt): nur Z-UTF8, Z-MOJI, Z-BIDI, Z-STEUER als Warnung (bricht keinen Code).
//   Befehle (--hook-befehl): B-UNSICHTBAR, B-NBSP, B-STRICH, B-ZITAT (typografische Anführungszeichen außerhalb
//   von Anführungszeichen), B-WINPFAD (Bash: C:\… ohne Anführungszeichen, Backslashes gehen verloren),
//   B-PS-UNDUND (PowerShell 5.1: && und || gibt es nicht).
//
// AUSNAHMEN: zeichen-wache.allow.txt im Projekt-Root, je Zeile:  <pfad-muster> <REGEL|*>  # Grund
//   Muster: * (ohne /), ** (beliebig tief). Eine Zeile ohne Grund ist selbst ein Fehler.
// Tut NICHT: Dateien ändern. Netz: keines.
import { readFileSync, existsSync, statSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import os from 'node:os';

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const WIN = process.platform === 'win32';

// ---------- Dateiarten ----------
const EXT = (d) => { const b = path.basename(d).toLowerCase(); const i = b.lastIndexOf('.'); return i > 0 ? b.slice(i + 1) : ''; };
const JS = new Set(['js', 'mjs', 'cjs']);
const SHELL = new Set(['sh', 'bash']);
const CODE = new Set([...JS, 'json', 'jsonc', 'webmanifest', 'html', 'htm', 'css', ...SHELL, 'py', 'ps1', 'psm1', 'bat', 'cmd', 'yml', 'yaml', 'rules', 'xml', 'svg', 'ts', 'mts', 'cts', 'java', 'kt', 'gradle', 'properties']);
const DOKU = new Set(['md', 'txt']);
const BOM_VERBOTEN = new Set([...JS, 'json', 'webmanifest', ...SHELL, 'py', 'yml', 'yaml', 'html', 'htm', 'css']);
const MAX_BYTES = 4 * 1024 * 1024;

function art(datei, buf) {
  const e = EXT(datei);
  if (CODE.has(e)) return 'code';
  if (DOKU.has(e)) return 'doku';
  if (!e && buf && buf.length > 2 && buf[0] === 0x23 && buf[1] === 0x21) return 'code'; // Shebang ohne Endung (git-hooks)
  return null;
}
const istShell = (datei, text) => SHELL.has(EXT(datei)) || (!EXT(datei) && /^#!.*\b(ba|da|z)?sh\b/.test(text || ''));

// ---------- Fund ----------
const fund = (regel, stufe, datei, zeile, spalte, was) => ({ regel, stufe, datei, zeile, spalte, was });
function zeileSpalte(text, idx) {
  let z = 1, s = 1;
  for (let i = 0; i < idx && i < text.length; i++) { if (text[i] === '\n') { z++; s = 1; } else s++; }
  return [z, s];
}
const hex = (c) => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');

// Kommentar-Erkennung je Zeile (nur für Regeln, die Kommentare ausnehmen)
function istKommentarZeile(datei, zeile) {
  const e = EXT(datei); const t = zeile.trim();
  if (SHELL.has(e) || e === 'yml' || e === 'yaml' || e === 'ps1' || e === 'psm1' || e === 'py' || !e) return t.startsWith('#');
  if (e === 'bat' || e === 'cmd') return /^(rem\b|::|@rem\b)/i.test(t);
  return false;
}

// ---------- Zeichenprüfung (ohne Syntax) ----------
const UNSICHTBAR = /[\u200B\u200C\u200D\u2060\u00AD]|(?!^)\uFEFF/g;
const BIDI = /[\u202A-\u202E\u2066-\u2069]/g;
const STEUER = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const MOJI = /\u00C3[\u0080-\u00BF]|\u00E2\u20AC|\u00C2[\u00A0-\u00BF]/g; // doppelt kodierte Umlaute — als Escape, sonst meldet sich die Datei selbst
const EMOJI_ZWJ = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]\uFE0F?\u200D\p{Extended_Pictographic}/u;

export function pruefeZeichen(datei, buf) {
  const a = art(datei, buf); if (!a) return [];
  const out = [];
  const doku = a === 'doku';
  const st = (f) => (doku ? 'W' : f);
  const text = buf.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(buf)) {
    const i = text.indexOf('\uFFFD'); const [z, s] = zeileSpalte(text, i < 0 ? 0 : i);
    out.push(fund('Z-UTF8', st('F'), datei, z, s, 'kein gültiges UTF-8 (vermutlich Windows-1252/ANSI gespeichert) — als UTF-8 neu speichern'));
    return out; // weitere Zeichenregeln wären Folgefehler
  }
  const e = EXT(datei);
  const bom = text.charCodeAt(0) === 0xFEFF;
  // BOM: Fehler, wo er etwas bricht (JSON.parse in Node, Shebang, bash, YAML); in HTML/CSS/JS nur Warnung (Browser und
  // Node überspringen ihn).
  if (bom && !doku && (BOM_VERBOTEN.has(e) || istShell(datei, text.slice(1)))) {
    const bricht = ['json', 'webmanifest', 'yml', 'yaml', ...SHELL].includes(e) || istShell(datei, text.slice(1)) || text.startsWith('\uFEFF#!');
    out.push(fund('Z-BOM', bricht ? 'F' : 'W', datei, 1, 1, 'BOM am Dateianfang — ohne BOM speichern'));
  }
  const nichtAscii = /[^\x00-\x7F]/.test(text);
  if ((e === 'ps1' || e === 'psm1') && nichtAscii && !bom) out.push(fund('Z-PS1-BOM', 'F', datei, 1, 1, 'Nicht-ASCII ohne BOM: PowerShell 5.1 liest ANSI, Umlaute werden Müll — als „UTF-8 mit BOM“ speichern'));
  if ((e === 'bat' || e === 'cmd') && nichtAscii && !/chcp\s+65001/i.test(text)) out.push(fund('Z-BAT-UTF8', 'W', datei, 1, 1, 'Nicht-ASCII ohne „chcp 65001“ — cmd zeigt Umlaute falsch'));
  const scan = (re, regel, stufe, was) => {
    re.lastIndex = 0; let m; let n = 0;
    while ((m = re.exec(text)) && n < 20) {
      if (regel === 'Z-UNSICHTBAR' && m.index === 0 && m[0] === '\uFEFF') continue;
      if (regel === 'Z-UNSICHTBAR' && m[0] === '\u200D' && EMOJI_ZWJ.test(text.slice(Math.max(0, m.index - 3), m.index + 3))) continue; // \uD83D\uDC69\u200D\uD83C\uDFEB: Emoji-Verbinder
      const [z, s] = zeileSpalte(text, m.index); out.push(fund(regel, stufe, datei, z, s, was(m[0]))); n++;
    }
  };
  if (!doku) scan(UNSICHTBAR, 'Z-UNSICHTBAR', 'F', (c) => `unsichtbares Zeichen ${hex(c)} — löschen`);
  scan(BIDI, 'Z-BIDI', st('F'), (c) => `Richtungs-Steuerzeichen ${hex(c)} — Code liest sich anders, als er läuft`);
  scan(STEUER, 'Z-STEUER', st('F'), (c) => `Steuerzeichen ${hex(c)}`);
  scan(MOJI, 'Z-MOJI', st('F'), (c) => `doppelt kodiertes UTF-8 „${c}“ — Datei wurde einmal falsch gelesen und gespeichert`);
  const crlf = (text.match(/\r\n/g) || []).length;
  const lf = (text.match(/\n/g) || []).length - crlf;
  const loneCR = text.search(/\r(?!\n)/);
  if (loneCR >= 0) { const [z, s] = zeileSpalte(text, loneCR); out.push(fund('Z-CR', st('F'), datei, z, s, 'einzelnes CR ohne LF')); }
  if (!doku && crlf && istShell(datei, text.replace(/^\uFEFF/, ''))) out.push(fund('Z-CRLF-SH', 'F', datei, 1, 1, `${crlf} CRLF-Zeilenenden in einem Shell-Skript — bash bricht ab; LF speichern und in .gitattributes „eol=lf“`));
  else if (!doku && crlf && lf) out.push(fund('Z-GEMISCHT', 'W', datei, 1, 1, `${crlf} CRLF und ${lf} LF gemischt`));
  if (!doku) {
    const shellig = istShell(datei, text) || ['bat', 'cmd', 'yml', 'yaml', 'ps1', 'psm1'].includes(e);
    const strichig = istShell(datei, text) || ['bat', 'cmd', 'yml', 'yaml'].includes(e);
    if (shellig) {
      const zeilen = text.split('\n');
      zeilen.forEach((zl, i) => {
        if (istKommentarZeile(datei, zl)) return;
        const nb = zl.search(/[\u00A0\u202F]/);
        if (nb >= 0) out.push(fund('Z-NBSP-SH', 'F', datei, i + 1, nb + 1, 'geschütztes Leerzeichen — die Shell sieht es nicht als Trenner; normales Leerzeichen setzen'));
        if (strichig) { const m = /(^|\s)([\u2012\u2013\u2014\u2212]{1,2})[A-Za-z]/.exec(zl); if (m) out.push(fund('Z-STRICH-SH', 'F', datei, i + 1, m.index + m[1].length + 1, `typografischer Strich „${m[2]}“ als Option — „-“ bzw. „--“ schreiben`)); }
        if ((e === 'yml' || e === 'yaml') && /^\t/.test(zl)) out.push(fund('Z-YAML-TAB', 'F', datei, i + 1, 1, 'Tab am Zeilenanfang — YAML erlaubt nur Leerzeichen'));
      });
    }
  }
  return out;
}

// ---------- Syntax ----------
let acorn = null; let acornHer = '';
function ladeAcorn(root) {
  if (acorn !== null) return acorn;
  const orte = [path.join(root, 'package.json'), path.join(root, 'functions', 'package.json'),
    path.join(process.env.EASYLANG_TOOLS || path.join(process.env.LOCALAPPDATA || os.homedir(), 'easylang-tools'), 'package.json'),
    path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'package.json')];
  for (const o of orte) { try { acorn = createRequire(o)('acorn'); acornHer = path.dirname(o); return acorn; } catch { /* nächster Ort */ } }
  acorn = false; return acorn;
}

function parseJs(text, istCjs) {
  const opt = { ecmaVersion: 'latest', allowHashBang: true, locations: true };
  let errMod = null, errScr = null;
  if (!istCjs) { try { acorn.parse(text, { ...opt, sourceType: 'module', allowAwaitOutsideFunction: true }); return null; } catch (e) { errMod = e; } }
  try { acorn.parse(text, { ...opt, sourceType: 'script', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true }); return null; } catch (e) { errScr = e; }
  if (istCjs || !errMod) return errScr;
  return (errScr.pos || 0) > (errMod.pos || 0) ? errScr : errMod;
}

function nodeCheck(abs) {
  const r = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
  if (r.status === 0) return null;
  const m = /:(\d+)\r?\n/.exec(r.stderr || ''); const zeile = m ? +m[1] : 1;
  const msg = ((r.stderr || '').split('\n').find((z) => /Error/.test(z)) || 'Syntaxfehler').trim();
  return { message: msg, loc: { line: zeile, column: 0 } };
}

function ohneJsonKommentare(t) {
  let o = '', i = 0, inStr = false;
  while (i < t.length) {
    const c = t[i];
    if (inStr) { o += c; if (c === '\\') { o += t[i + 1] || ''; i += 2; continue; } if (c === '"') inStr = false; i++; continue; }
    if (c === '"') { inStr = true; o += c; i++; continue; }
    if (c === '/' && t[i + 1] === '/') { while (i < t.length && t[i] !== '\n') i++; continue; }
    if (c === '/' && t[i + 1] === '*') { const j = t.indexOf('*/', i + 2); const teil = t.slice(i, j < 0 ? t.length : j + 2); o += teil.replace(/[^\n]/g, ' '); i = j < 0 ? t.length : j + 2; continue; }
    o += c; i++;
  }
  return o.replace(/,(\s*[}\]])/g, '$1');
}
function jsonFehler(text) {
  try { JSON.parse(text); return null; } catch (e) {
    const m = /position (\d+)/.exec(e.message); const [z, s] = m ? zeileSpalte(text, +m[1]) : [1, 1];
    return { msg: e.message.replace(/\s*in JSON at position \d+.*$/, ''), z, s };
  }
}
const jsonLocker = (d) => /(^|\/)(tsconfig[^/]*|jsconfig[^/]*)\.json$/i.test(d) || /(^|\/)\.vscode\//.test(d) || EXT(d) === 'jsonc';

function cssKlammern(text) {
  // Kommentare und Zeichenketten überspringen, dann { } zählen; erste Stelle, an der die Tiefe negativ wird, oder Ende.
  // Dazu Warnungen (Audit 2026-12-06 N2): eine fehlende } kann von einer überzähligen } weiter hinten ausgeglichen
  // werden — dann stimmt die Zahl, aber die nächste Regel steckt IN der vorigen. Jede Regel in einer Regel (nicht in
  // @media/@supports/…, ohne „&“) wird gemeldet: CSS-Verschachtelung ohne „&“ ist selten Absicht.
  let i = 0, q = null, letzteOffen = -1, grenze = 0; const stapel = []; const warnungen = [];
  while (i < text.length) {
    const c = text[i];
    if (q) { if (c === '\\') { i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '/' && text[i + 1] === '*') { const j = text.indexOf('*/', i + 2); i = j < 0 ? text.length : j + 2; continue; }
    if (c === '"' || c === "'") { q = c; i++; continue; }
    if (c === '{') {
      const vorspann = text.slice(grenze, i).replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
      const at = vorspann.startsWith('@');
      if (stapel.length && stapel[stapel.length - 1] === 'regel' && !at && !vorspann.includes('&'))
        warnungen.push({ idx: grenze + text.slice(grenze, i).search(/\S/), was: `Regel „${vorspann.slice(0, 40)}“ steckt in einer Regel — fehlt davor eine }?` });
      stapel.push(at ? 'at' : 'regel'); letzteOffen = i; grenze = i + 1;
    }
    if (c === '}') { if (!stapel.length) return { idx: i, was: 'schließende } ohne öffnende', warnungen }; stapel.pop(); grenze = i + 1; }
    if (c === ';') grenze = i + 1;
    i++;
  }
  if (stapel.length) return { idx: letzteOffen, was: `${stapel.length} { nicht geschlossen`, warnungen };
  return { warnungen };
}
const cssFunde = (er, datei, text, z0 = 1, praefix = '') => {
  const out = [];
  if (er.was) { const [z, s] = zeileSpalte(text, er.idx); out.push(fund('Z-CSS', 'F', datei, z0 + z - 1, z0 > 1 ? 1 : s, praefix + er.was)); }
  for (const w of er.warnungen) { const [z, s] = zeileSpalte(text, w.idx); out.push(fund('Z-CSS-NEST', 'W', datei, z0 + z - 1, z0 > 1 ? 1 : s, praefix + w.was)); }
  return out;
};

// <script> und <style> aus HTML
function htmlBloecke(roh) {
  const out = [];
  // HTML-Kommentare durch Leerzeichen gleicher Länge ersetzen (Zeilen bleiben), sonst zählt „<script> tag“ im Kommentar.
  const text = roh.replace(/<!--[\s\S]*?-->/g, (k) => k.replace(/[^\n]/g, ' '));
  const re = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi; let m;
  while ((m = re.exec(text))) {
    const tag = m[1].toLowerCase(); const attrs = m[2]; const inhalt = m[3];
    const start = m.index + m[0].indexOf('>') + 1;
    if (tag === 'style') { out.push({ art: 'css', inhalt, start }); continue; }
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const typ = (/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs) || [])[1]?.toLowerCase() || '';
    if (!typ || typ === 'module' || /javascript|ecmascript/.test(typ)) out.push({ art: 'js', modul: typ === 'module', inhalt, start });
    else if (/json|importmap/.test(typ)) out.push({ art: 'json', inhalt, start });
  }
  return out;
}

export function pruefeSyntax(datei, buf, root, abs) {
  const out = []; const e = EXT(datei);
  const text = buf.toString('utf8').replace(/^\uFEFF/, '');
  if (JS.has(e)) {
    if (ladeAcorn(root)) { const er = parseJs(text, e === 'cjs'); if (er) out.push(fund('Z-JS', 'F', datei, er.loc?.line || 1, (er.loc?.column || 0) + 1, er.message.replace(/\s*\(\d+:\d+\)$/, ''))); }
    else if (abs) { const er = nodeCheck(abs); if (er) out.push(fund('Z-JS', 'F', datei, er.loc.line, 1, er.message)); }
  } else if (e === 'json' || e === 'jsonc' || e === 'webmanifest') {
    const er = jsonFehler(jsonLocker(datei) ? ohneJsonKommentare(text) : text);
    if (er) out.push(fund('Z-JSON', 'F', datei, er.z, er.s, er.msg));
  } else if (e === 'css') {
    out.push(...cssFunde(cssKlammern(text), datei, text));
  } else if (e === 'html' || e === 'htm') {
    for (const b of htmlBloecke(text)) {
      const [z0] = zeileSpalte(text, b.start);
      if (b.art === 'js' && ladeAcorn(root)) {
        const er = parseJs(b.inhalt, false);
        if (er) out.push(fund('Z-JS', 'F', datei, z0 + (er.loc?.line || 1) - 1, (er.loc?.column || 0) + 1, '<script>: ' + er.message.replace(/\s*\(\d+:\d+\)$/, '')));
      } else if (b.art === 'json' && b.inhalt.trim()) {
        const er = jsonFehler(b.inhalt); if (er) out.push(fund('Z-JSON', 'F', datei, z0 + er.z - 1, er.s, '<script type=json>: ' + er.msg));
      } else if (b.art === 'css') {
        out.push(...cssFunde(cssKlammern(b.inhalt), datei, b.inhalt, z0, '<style>: '));
      }
    }
  }
  return out;
}

// Werkzeuge, die je Datei einen Prozess bräuchten, laufen gesammelt.
function gitBash() {
  if (!WIN) return 'bash';
  for (const p of ['C:/Program Files/Git/bin/bash.exe', 'C:/Program Files/Git/usr/bin/bash.exe', path.join(process.env.LOCALAPPDATA || '', 'Programs/Git/bin/bash.exe')]) if (existsSync(p)) return p;
  return null; // nie die WSL-bash aus System32: sie versteht keine Windows-Pfade
}
function pruefeExtern(root, liste, hinweise) {
  const out = [];
  const py = liste.filter((d) => EXT(d.rel) === 'py');
  if (py.length) {
    const code = 'import sys,json\nfor p in sys.argv[1:]:\n  try:\n    compile(open(p,"rb").read(),p,"exec")\n  except SyntaxError as e:\n    print(json.dumps([p,e.lineno or 1,e.offset or 1,e.msg]))\n  except Exception as e:\n    print(json.dumps([p,1,1,str(e)]))\n';
    const exe = WIN ? 'python' : 'python3';
    const r = spawnSync(exe, ['-c', code, ...py.map((d) => d.abs)], { encoding: 'utf8', maxBuffer: 1 << 24 });
    if (r.error || (r.status !== 0 && !r.stdout)) hinweise.push(`Python nicht ausführbar (${r.error?.code || r.status}) — Z-PY übersprungen`);
    else for (const z of r.stdout.split('\n').filter(Boolean)) { try { const [p, l, c, m] = JSON.parse(z); const d = py.find((x) => path.resolve(x.abs) === path.resolve(p)); out.push(fund('Z-PY', 'F', d ? d.rel : p, l, c, m)); } catch { /* fremde Ausgabe */ } }
  }
  const sh = liste.filter((d) => d.shell && !d.crlf);
  if (sh.length) {
    const bash = gitBash();
    if (!bash) hinweise.push('Git Bash nicht gefunden — Z-SH übersprungen');
    else for (const d of sh) {
      const r = spawnSync(bash, ['-n', d.abs], { encoding: 'utf8' });
      if (r.error) { hinweise.push(`bash nicht ausführbar — Z-SH übersprungen`); break; }
      if (r.status !== 0) { const m = /line (\d+): (.*)/.exec(r.stderr || ''); out.push(fund('Z-SH', 'F', d.rel, m ? +m[1] : 1, 1, (m ? m[2] : (r.stderr || '').trim()).slice(0, 200))); }
    }
  }
  const ps = liste.filter((d) => ['ps1', 'psm1'].includes(EXT(d.rel)));
  if (ps.length) {
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'zeichen-wache-'));
    const skript = path.join(tmp, 'parse.ps1');
    writeFileSync(skript, '\uFEFF' + '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; foreach ($p in $args) { $t = $null; $e = $null; [void][System.Management.Automation.Language.Parser]::ParseFile($p, [ref]$t, [ref]$e); foreach ($x in $e) { Write-Output ("{0}`t{1}`t{2}`t{3}" -f $p, $x.Extent.StartLineNumber, $x.Extent.StartColumnNumber, $x.Message) } }\r\n');
    const exe = WIN ? 'powershell.exe' : 'pwsh';
    const r = spawnSync(exe, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', skript, ...ps.map((d) => d.abs)], { encoding: 'utf8', maxBuffer: 1 << 24 });
    rmSync(tmp, { recursive: true, force: true });
    if (r.error) hinweise.push(`${exe} nicht ausführbar — Z-PS1 übersprungen`);
    else for (const z of (r.stdout || '').split(/\r?\n/).filter(Boolean)) { const [p, l, c, ...m] = z.split('\t'); const d = ps.find((x) => path.resolve(x.abs) === path.resolve(p)); out.push(fund('Z-PS1', 'F', d ? d.rel : p, +l || 1, +c || 1, m.join(' '))); }
  }
  return out;
}

// ---------- Ausnahmen ----------
function globRe(muster) {
  let r = ''; for (let i = 0; i < muster.length; i++) {
    const c = muster[i];
    if (c === '*' && muster[i + 1] === '*') { r += '.*'; i++; if (muster[i + 1] === '/') i++; }
    else if (c === '*') r += '[^/]*'; else if (c === '?') r += '[^/]'; else r += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + r + '$');
}
function ladeAllow(root) {
  const f = path.join(root, 'zeichen-wache.allow.txt'); const regeln = []; const ohneGrund = [];
  if (!existsSync(f)) return { regeln, ohneGrund };
  readFileSync(f, 'utf8').split(/\r?\n/).forEach((z, i) => {
    const t = z.trim(); if (!t || t.startsWith('#')) return;
    const [teil, grund] = [t.split('#')[0].trim(), t.includes('#') ? t.slice(t.indexOf('#') + 1).trim() : ''];
    const [muster, regel = '*'] = teil.split(/\s+/);
    if (!grund) ohneGrund.push(i + 1);
    regeln.push({ re: globRe(muster), regel });
  });
  return { regeln, ohneGrund };
}
const erlaubt = (allow, f) => allow.regeln.some((a) => (a.regel === '*' || a.regel === f.regel) && a.re.test(f.datei));
const dateiAus = (allow, d) => allow.regeln.some((a) => a.regel === '*' && a.re.test(d));

// ---------- Dateiliste ----------
function git(root, args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) return null;
  return r.stdout.split('\0').map((s) => s.trim()).filter(Boolean);
}
function dateiliste(root) {
  if (has('--dateien')) return (val('--dateien') || '').split(',').map((s) => s.trim()).filter(Boolean).map((d) => path.relative(root, path.resolve(root, d)).replace(/\\/g, '/'));
  let l;
  if (has('--gestaged')) l = git(root, ['diff', '--cached', '--name-only', '-z', '--diff-filter=ACMR']);
  else if (has('--geaendert')) { const a = git(root, ['diff', '--name-only', '-z', 'HEAD']); const b = git(root, ['ls-files', '-z', '-o', '--exclude-standard']); l = a && b ? [...new Set([...a, ...b])] : null; }
  else l = git(root, ['ls-files', '-z', '-c', '-o', '--exclude-standard']);
  if (!l) { console.error('zeichen-wache: kein git-Repo in ' + root + ' (oder git fehlt) — --dateien benutzen'); process.exit(2); }
  return [...new Set(l)];
}

// Vorgemerkter Inhalt (Index) statt Arbeitsstand (Audit 2026-12-06 N1): wer nur einen Teil einer Datei vormerkt,
// bekommt sonst Fehlalarme aus dem nicht vorgemerkten Teil oder übersieht einen vorgemerkten Fehler.
function indexLeser(root) {
  return (rel) => {
    const r = spawnSync('git', ['cat-file', 'blob', ':0:' + rel], { cwd: root, maxBuffer: MAX_BYTES + 1 });
    return r.status === 0 && r.stdout.length <= MAX_BYTES ? r.stdout : null;
  };
}

export function pruefe(root, dateien, { lese = null } = {}) {
  const allow = ladeAllow(root); const funde = []; const liste = []; const hinweise = []; let gezaehlt = 0;
  // Externe Prüfer (python, bash, PowerShell, node --check) brauchen eine Datei: vorgemerkter Inhalt in eine Kopie.
  let kopien = null;
  try {
  for (const rel of dateien) {
    if (/(^|\/)(node_modules|\.git)\//.test(rel) || dateiAus(allow, rel)) continue;
    let abs = path.join(root, rel); let buf;
    if (lese) {
      buf = lese(rel); if (!buf) continue;
      kopien = kopien || mkdtempSync(path.join(os.tmpdir(), 'zeichen-wache-index-'));
      abs = path.join(kopien, String(gezaehlt) + '-' + path.basename(rel)); writeFileSync(abs, buf);
    } else {
      let st; try { st = statSync(abs); } catch { continue; } // gelöscht
      if (!st.isFile() || st.size > MAX_BYTES) continue;
      buf = readFileSync(abs);
    }
    if (!art(rel, buf)) continue;
    gezaehlt++;
    const z = pruefeZeichen(rel, buf); funde.push(...z);
    if (z.some((f) => f.regel === 'Z-UTF8')) continue;
    if (art(rel, buf) === 'code') {
      funde.push(...pruefeSyntax(rel, buf, root, abs));
      const text = buf.toString('utf8');
      liste.push({ rel, abs, shell: istShell(rel, text.replace(/^\uFEFF/, '')), crlf: text.includes('\r\n') });
    }
  }
  funde.push(...pruefeExtern(root, liste, hinweise));
  } finally { if (kopien) rmSync(kopien, { recursive: true, force: true }); }
  const offen = funde.filter((f) => !erlaubt(allow, f));
  return { funde: offen, ausgenommen: funde.length - offen.length, gezaehlt, hinweise, ohneGrund: allow.ohneGrund, parser: acorn ? 'acorn aus ' + acornHer : acorn === false ? 'node --check (acorn nicht gefunden, langsamer)' : 'keine JS-Datei' };
}

// ---------- Befehle (PreToolUse) ----------
export function pruefeBefehl(werkzeug, cmd) {
  const out = []; const ps = /powershell/i.test(werkzeug);
  const melde = (regel, was) => out.push({ regel, was });
  const u = cmd.match(/[\u200B-\u200D\u2060\uFEFF\u00AD\u202A-\u202E\u2066-\u2069\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/);
  if (u) melde('B-UNSICHTBAR', `unsichtbares oder Steuerzeichen ${hex(u[0])} im Befehl — Befehl neu tippen`);
  if (/\r(?!\n)/.test(cmd)) melde('B-UNSICHTBAR', 'einzelnes CR im Befehl');
  // Nur den Befehlsteil vor einem Heredoc-Inhalt ansehen; Anführungszeichen verfolgen.
  // Ein „<<“ in Anführungszeichen ist Text, kein Heredoc (Audit 2026-12-06 N4); „<<<“ ist ein Here-String.
  const zeilen = cmd.split('\n'); let teil = []; let heredoc = null; let zq = null;
  for (const z of zeilen) {
    if (heredoc) { if (z.trim() === heredoc) heredoc = null; continue; }
    teil.push(z);
    let maske = '';
    for (let i = 0; i < z.length; i++) {
      const c = z[i];
      if (zq) { if (c === zq) zq = null; else if (zq === '"' && c === '\\') { i++; maske += ' '; } maske += ' '; continue; }
      if (!ps && c === '\\') { maske += '  '; i++; continue; }
      if (c === "'" || c === '"') { zq = c; maske += ' '; continue; }
      maske += c;
    }
    const hm = !ps && /(^|[^<])<<-?(?!<)/.exec(maske);
    const h = hm && /^<<-?\s*['"]?([A-Za-z_][A-Za-z0-9_]*)['"]?/.exec(z.slice(hm.index + hm[1].length));
    if (h) { heredoc = h[1]; zq = null; }
    if (ps && /@['"]\s*$/.test(z)) heredoc = /@'\s*$/.test(z) ? "'@" : '"@';
  }
  const t = teil.join('\n');
  let q = null; let draussen = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === q) q = null; else if (q === '"' && c === (ps ? '`' : '\\')) i++; draussen += ' '; continue; }
    if (c === "'" || c === '"') { q = c; draussen += ' '; continue; }
    if (c === (ps ? '`' : '\\') && !ps && !/[A-Za-z]:$/.test(t.slice(Math.max(0, i - 2), i))) { draussen += c + (t[i + 1] || ''); i++; continue; }
    draussen += c;
  }
  if (/[\u00A0\u202F]/.test(draussen)) melde('B-NBSP', 'geschütztes Leerzeichen außerhalb von Anführungszeichen — normales Leerzeichen setzen');
  if (/(^|\s)[\u2012\u2013\u2014\u2212]{1,2}[A-Za-z]/.test(draussen)) melde('B-STRICH', 'typografischer Strich als Option („–x“) — „-“ bzw. „--“ schreiben');
  if (/[\u201C\u201D\u201E\u201F\u00AB\u00BB]|(^|\s)[\u2018\u2019\u201A]|[\u2018\u2019\u201A](\s|$)/.test(draussen)) melde('B-ZITAT', 'typografisches Anführungszeichen außerhalb von "…" oder \'…\' — die Shell sieht es als Text, nicht als Klammer');
  if (!ps && /(^|[\s=])[A-Za-z]:\\[^\s]/.test(draussen)) melde('B-WINPFAD', 'Windows-Pfad mit \\ ohne Anführungszeichen — bash verschluckt die Backslashes; "C:/…" oder in Anführungszeichen schreiben');
  if (ps && /&&|\|\|/.test(draussen)) melde('B-PS-UNDUND', 'PowerShell 5.1 kennt && und || nicht — „A; if ($?) { B }“ schreiben');
  return out;
}

// ---------- Hooks ----------
function stdinJson() { try { return JSON.parse(readFileSync(0, 'utf8')); } catch { return null; } }
function gitRoot(start) {
  let dir = start;
  for (let k = 0; k < 20; k++) { if (existsSync(path.join(dir, '.git'))) return dir; const up = path.dirname(dir); if (up === dir) break; dir = up; }
  return null;
}
function hookDatei() {
  const j = stdinJson(); const fp = j && j.tool_input && (j.tool_input.file_path || j.tool_input.notebook_path);
  if (!fp || !existsSync(fp)) return;
  try {
    const abs = path.resolve(fp); const root = gitRoot(path.dirname(abs)) || path.dirname(abs);
    const rel = path.relative(root, abs).replace(/\\/g, '/');
    const { funde } = pruefe(root, [rel]);
    const f = funde.filter((x) => x.stufe === 'F'); if (!f.length) return;
    process.stderr.write(`zeichen-wache (WEB §36): ${f.length} Fehler in ${rel} — jetzt beheben, sonst bricht ein Test, Commit oder Lauf daran ab:\n` + f.slice(0, 12).map((x) => `  ${x.regel} ${x.datei}:${x.zeile}:${x.spalte} — ${x.was}`).join('\n') + '\n');
    process.exit(2);
  } catch (e) { process.stderr.write(`zeichen-wache: Fehler im Hook (${e.message}) — Prüfung übersprungen.\n`); }
}
function hookBefehl() {
  const j = stdinJson(); const cmd = j && j.tool_input && j.tool_input.command; if (typeof cmd !== 'string') return;
  const f = pruefeBefehl(j.tool_name || '', cmd); if (!f.length) return;
  process.stderr.write(`zeichen-wache (WEB §36): Befehl NICHT ausgeführt — er würde an Zeichen scheitern:\n` + f.map((x) => `  ${x.regel} — ${x.was}`).join('\n') + '\nBefehl korrigieren und neu senden. Fehlalarm: Grund nennen und den Befehl umformulieren (z. B. Text in eine Datei schreiben).\n');
  process.exit(2);
}

// ---------- Selbstprobe ----------
function selbstprobe() {
  const B = (s) => Buffer.from(s, 'utf8');
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'zeichen-wache-probe-'));
  const dateien = {
    'a.js': ['Z-JS', B('const a = { x: 1 y: 2 };\n')],
    'b.js': ['Z-JS', B('const s = \u201Ehallo\u201C;\n')],
    'c.json': ['Z-JSON', B('{ "a": 1 "b": 2 }\n')],
    'd.css': ['Z-CSS', B('a { color: red;\n')],
    'e.html': ['Z-JS', B('<script>let x = [1 2];</script>\n')],
    'f.sh': ['Z-CRLF-SH', B('#!/bin/sh\r\necho hi\r\n')],
    'g.sh': ['Z-SH', B('#!/bin/sh\nif true; then\necho x\n')],
    'h.sh': ['Z-STRICH-SH', B('#!/bin/sh\ngit push \u2013force\n')],
    'i.js': ['Z-UTF8', Buffer.from([0x2f, 0x2f, 0x20, 0xe4, 0x0a])],
    'j.js': ['Z-MOJI', B('// Gr\u00C3\u00BC\u00C3\u0178e\n')],
    'k.js': ['Z-UNSICHTBAR', B('const a\u200B = 1;\n')],
    'l.js': ['Z-BIDI', B('// \u202E x\n')],
    'm.json': ['Z-BOM', B('\uFEFF{"a":1}\n')],
    'n.ps1': ['Z-PS1-BOM', B('Write-Output "Gr\u00FC\u00DFe"\r\n')],
    'o.py': ['Z-PY', B('def f(:\n  pass\n')],
    'p.yml': ['Z-YAML-TAB', B('a:\n\tb: 1\n')],
    'q.js': ['Z-CR', B('const a = 1;\rconst b = 2;\n')],
    'r.ps1': ['Z-PS1', B('\uFEFFif ($a { }\r\n')],
    's.sh': ['Z-NBSP-SH', B('#!/bin/sh\necho\u00A0hi\n')],
    't.js': ['Z-STEUER', B('const a = 1;\u001B\n')],
    'u.js': ['Z-UNSICHTBAR', B('const re = /[\uFE0F\u200D]/u;\n')],
    'v.css': ['Z-CSS-NEST', B('a { color: red;\nb { color: blue; }\n}\n')],
    'w.html': ['Z-CSS-NEST', B('<style>\na { color: red;\nb { color: blue; } }\n</style>\n')],
  };
  const gut = {
    'gut.mjs': B('#!/usr/bin/env node\nimport x from "./y.js" with { type: "json" };\nconst s = \'\u201Egut\u201C\';\nexport default s;\n'),
    'gut.cjs': B('if (require.main) return;\nmodule.exports = 1;\n'),
    'gut.json': B('{"a": [1, 2]}\n'),
    'tsconfig.json': B('{\n  // Kommentar\n  "a": 1,\n}\n'),
    'gut.html': B('<style>a{b:c}</style><script type="module">import a from "./a.js"; await a();</script><script type="application/ld+json">{"a":1}</script>\n'),
    'gut.sh': B('#!/bin/sh\n# Kommentar \u2013 mit Strich\necho "\u201Ezitiert\u201C"\n'),
    'gut.ps1': B('\uFEFFWrite-Output "Gr\u00FC\u00DFe"\r\n'),
    'gut.py': B('print("\u00e4")\n'),
    'gut2.js': B('// Lehrerin \u{1F469}\u200D\u{1F3EB}\n'),
    'gut3.html': B('<!-- <script> tag wird geladen --><p>x</p>\n'),
    'gut.md': B('Text mit \u00e4 und \u201EZitat\u201C.\n'),
    'gut.css': B('@media (max-width: 1px) { a { b: c; } }\n@keyframes k { from { o: 0; } to { o: 1; } }\n.a { color: red; &:hover { color: blue; } .b & { x: y; } }\n@supports (x: y) { @media print { a { b: \'{\'; } } }\n'),
  };
  const fehler = [];
  try {
    for (const [n, [, b]] of Object.entries(dateien)) writeFileSync(path.join(tmp, n), b);
    for (const [n, b] of Object.entries(gut)) writeFileSync(path.join(tmp, n), b);
    const { funde, hinweise } = pruefe(tmp, [...Object.keys(dateien), ...Object.keys(gut)]);
    for (const [n, [regel]] of Object.entries(dateien)) {
      if (hinweise.some((h) => (regel === 'Z-SH' && /bash/i.test(h)) || (regel === 'Z-PY' && /Python/.test(h)) || (regel === 'Z-PS1' && /ps|powershell/i.test(h)))) continue;
      if (!funde.some((f) => f.datei === n && f.regel === regel)) fehler.push(`${regel} feuert nicht an ${n}`);
    }
    for (const n of Object.keys(gut)) for (const f of funde.filter((x) => x.datei === n && (x.stufe === 'F' || x.regel === 'Z-CSS-NEST'))) fehler.push(`Fehlalarm ${f.regel} an ${n}: ${f.was}`);
    // --gestaged liest den Index: vorgemerkt fehlerhaft + Arbeitsstand gut muss feuern, umgekehrt schweigen.
    const repo = path.join(tmp, 'repo'); mkdirSync(repo);
    if (spawnSync('git', ['init', '-q'], { cwd: repo }).status === 0) {
      writeFileSync(path.join(repo, 'x.json'), '{"a": 1 "b": 2}\n'); writeFileSync(path.join(repo, 'y.json'), '{"a": 1}\n');
      spawnSync('git', ['add', 'x.json', 'y.json'], { cwd: repo });
      writeFileSync(path.join(repo, 'x.json'), '{"a": 1}\n'); writeFileSync(path.join(repo, 'y.json'), '{"a": 1 "b": 2}\n');
      const ix = pruefe(repo, ['x.json', 'y.json'], { lese: indexLeser(repo) }).funde;
      if (!ix.some((f) => f.datei === 'x.json' && f.regel === 'Z-JSON')) fehler.push('--gestaged übersieht einen vorgemerkten Fehler (liest den Arbeitsstand)');
      if (ix.some((f) => f.datei === 'y.json')) fehler.push('--gestaged meldet einen Fehler, der nur im Arbeitsstand steht');
    } else fehler.push('git nicht ausführbar — Probe --gestaged nicht gelaufen');
    const befehle = [
      ['Bash', 'git push \u2013force', 'B-STRICH'], ['Bash', 'echo \u201Ehallo\u201C', 'B-ZITAT'], ['Bash', 'cd C:\\Users\\pc', 'B-WINPFAD'],
      ['Bash', 'ls\u00A0-la', 'B-NBSP'], ['PowerShell', 'npm test && echo ok', 'B-PS-UNDUND'], ['Bash', 'echo a\u200Bb', 'B-UNSICHTBAR'],
      ['Bash', 'echo "a <<EOF"\ngit push \u2013force', 'B-STRICH'], ["Bash", "grep '<<X' f\ngit push \u2013force", 'B-STRICH'],
      ['Bash', 'cat <<< "x"\ngit push \u2013force', 'B-STRICH'],
    ];
    for (const [w, c, regel] of befehle) if (!pruefeBefehl(w, c).some((f) => f.regel === regel)) fehler.push(`${regel} feuert nicht an: ${c}`);
    const gutBefehle = [['Bash', 'git commit -m "Fix: \u201Eneu\u201C \u2013 fertig"'], ['Bash', 'cd "C:\\Users\\pc" && ls'], ['Bash', "python - <<'EOF'\nprint(\u201Ex\u201C)\nEOF"], ['PowerShell', 'Write-Output "a && b"'], ['Bash', 'echo a && echo b || true']];
    for (const [w, c] of gutBefehle) for (const f of pruefeBefehl(w, c)) fehler.push(`Fehlalarm ${f.regel} an: ${c}`);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  return fehler;
}

// ---------- Ausgabe ----------
function main() {
  if (has('--hook')) return hookDatei();
  if (has('--hook-befehl')) return hookBefehl();
  if (has('--rot')) { const f = selbstprobe(); console.log(f.length ? 'Selbstprobe ROT:\n  ' + f.join('\n  ') : 'Selbstprobe grün: jede Regel feuert, gute Beispiele schweigen.'); process.exit(f.length ? 1 : 0); }
  if (!['--alle', '--geaendert', '--gestaged', '--dateien'].some(has)) { console.log('Umfang fehlt: --alle, --geaendert, --gestaged oder --dateien a,b'); process.exit(2); }
  const root = path.resolve(val('--root') || process.cwd());
  const t0 = Date.now();
  const r = pruefe(root, dateiliste(root), { lese: has('--gestaged') ? indexLeser(root) : null });
  const F = r.funde.filter((f) => f.stufe === 'F'); const W = r.funde.filter((f) => f.stufe === 'W');
  if (has('--json')) { console.log(JSON.stringify({ ...r, fehler: F.length, warnungen: W.length }, null, 1)); }
  else {
    const zeig = (l) => l.map((f) => `  ${f.regel.padEnd(13)} ${f.datei}:${f.zeile}:${f.spalte} — ${f.was}`).join('\n');
    if (F.length) console.log('FEHLER:\n' + zeig(F.slice(0, 200)) + (F.length > 200 ? `\n  … und ${F.length - 200} weitere (--json)` : ''));
    if (W.length && has('--warnungen')) console.log('WARNUNGEN:\n' + zeig(W.slice(0, 200)));
    for (const h of r.hinweise) console.log('Hinweis: ' + h);
    if (r.ohneGrund.length) console.log(`zeichen-wache.allow.txt: Zeile(n) ${r.ohneGrund.join(', ')} ohne Grund (# …) — gilt als Fehler`);
    const je = {}; for (const f of W) je[f.regel] = (je[f.regel] || 0) + 1;
    console.log(`zeichen-wache: ${r.gezaehlt} Dateien, ${F.length} Fehler, ${W.length} Warnungen${W.length ? ' (' + Object.entries(je).map(([k, v]) => k + ' ' + v).join(', ') + (has('--warnungen') ? '' : '; einzeln mit --warnungen') + ')' : ''}, ${r.ausgenommen} ausgenommen · ${((Date.now() - t0) / 1000).toFixed(1)} s · Parser: ${r.parser}`);
  }
  process.exit(F.length || r.ohneGrund.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))) main();
