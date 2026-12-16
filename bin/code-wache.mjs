#!/usr/bin/env node
// code-wache.mjs — sucht nach jeder Code-Änderung die drei teuersten Fehlerarten: Zeit (Z), Doppeltes (D), Rolle (R).
// Regel: WEB_GUIDELINES_UNIVERSAL.md §35 (B1/B2/L1: §38). Entstanden aus myLangSite 2026-12-01
//   (doc/Task_2026-12-01_Code-Wache-Zeit-Doppelt-Rolle.txt): in zwei Tagen sieben Anzeigen in der Gerätezone, ein
//   fester Rückfall auf Berlin, vier Kopien „Profil → Zone“, sechs Umrechner, drei Rollen-Verwechslungen. Jede hatte
//   dieselbe Wurzel: ein Wert oder eine Rolle wurde an einer zweiten Stelle neu bestimmt statt aus der einen Quelle.
//
// AUFRUF (im Projekt-Root oder mit --root):
//   node <guidelines>/bin/code-wache.mjs --alle              alles prüfen, neue Funde zeigen (gegen Baseline)
//   node <guidelines>/bin/code-wache.mjs --geaendert         nur Dateien, die git als geändert/neu kennt
//   node <guidelines>/bin/code-wache.mjs --dateien a.js,b.js nur diese Dateien (D: Gruppen, die sie berühren)
//   Optionen: --streng (Exit 1 bei neuen Funden) · --nur Z,D1 · --json · --alt (auch Baseline-Funde zeigen)
//             --baseline-schreiben (Altbestand festhalten; nur beim Einführen oder wenn Funde BEHOBEN wurden)
//             --rot (Selbstprobe: jede Regel muss an einem Beispiel feuern, an einem guten schweigen)
//             --hook (Claude-Code-Hook PostToolUse: liest JSON von stdin, prüft die geänderte Datei, Exit 2 = Meldung)
//
// REGELN
//   Z1 Intl.DateTimeFormat / toLocale…String ohne timeZone → Gerätezone statt Profil-Zone des Lesers
//   Z2 getHours/getDay/getDate/… oder setHours/… (Ortszeit des Geräts) außerhalb der Zeit-Quelle
//   Z3 toISOString().slice(0,10) / .split('T')[0] als Tagesdatum → UTC-Tag statt Tag in der Zone
//   Z4 new Date(`${d}T${t}`) ohne Z/Versatz oder new Date(j, m, t …) → wird in der Gerätezone gelesen
//   Z5 feste Zone als Text ('Europe/Berlin') → fester Rückfall auf eine Stadt
//   Z6 eigene Umrechnung: formatToParts, getTimezoneOffset, timeZoneName, Versatz gerundet auf Stunden
//   Z7 Datumsformat von Hand: replace(/-/g,'_') oder zurück
//   D1 gleicher Funktionsname in mehreren Dateien (Modul-Ebene/export oder Fachwort im Namen)
//   D2 gleicher Funktionskörper (Namen umbenannt) an mehreren Stellen
//   D3 kopierter Block ab --fenster Token (Vorgabe 70) in zwei Dateien
//   D4 Rollen-Paar (Dateiname gleich bis auf die Rolle, z. B. student-wallet.html ↔ teacher-wallet.html) zu mehr als
//      paarAnteil (Vorgabe 30 %) gleich → Kopie, die auseinanderläuft; ein Baustein für beide (seit 2026-12-10)
//   D1–D4 lesen auch <script>-Blöcke der HTML-Seiten (Ordner aus vertragHtml, nicht rekursiv)
//   R1 feste Rolle als Rückfall/Vorgabe (|| 'teacher', role = 'auto' …)
//   R2 Rolle direkt aus dem Speicher (localStorage.getItem('role')) statt aus der Rollen-Quelle
//   R3 Sammlung aus der Rolle von Hand gewählt (? 'teachers' : 'students', `${role}s`)
//   V1 Ereignis-Vertrag: Empfänger liest detail-Felder, die ein Sender (oder keiner) schickt (seit 2026-12-10)
//   V2 eigenes Ereignis auf window/document ohne Sender und ohne Nennung als Text (toter Empfänger)
//   F1 Feldname in anderer Schreibweise als die Feldliste (first_name/firstName, Liste kennt firstname) (seit 2026-12-11)
//   F2 Feldliste hat zwei Formen desselben Feldes (created_at und createdAt)
//   G1 stille Grenze: Abfrage mit limit(N)/limitToLast(N), N nicht 0/1, in einer Datei ohne Weiterblättern
//      (startAfter/endBefore/startAt/endAt/offset) und ohne Vergleich „.size/.length >= N“ → Einträge über N
//      verschwinden still (Beleg myLangSite 10.12.: Wallet-Verlauf endete nach 100 Buchungen) (seit 2026-12-11)
//   B1 Seite lädt die eigene Datei einer ANDEREN Seite (admin.html -> css/index.css): ändert die andere Seite ihre
//      Datei, bricht diese still (Beleg German 16.12.: Startseiten-Umbau nahm .hero/.cards, Admin stand ohne Stil).
//      „Eigene Datei“ = gleicher Name wie eine Seite (index.css/index.js zu index.html). (seit 2026-12-16)
//   B2 globaler CSS-Name (@font-face-Familie, @keyframes) aus Datei A wird in Datei B benutzt, B deklariert ihn nicht,
//      und eine Seite lädt A und B zusammen -> A verändert B still (Beleg German 16.12.: @font-face „Figtree“ der
//      Navbar galt seitenweit, drei Übungen brachen anders um). Gewollte Quellen: cssNamenQuellen. (seit 2026-12-16)
//   L1 Lader ohne Fehlerfall: x.onload = … bzw. x.addEventListener('load', …) ohne x.onerror / 'error' in derselben
//      Datei -> bei Ladefehler warten die Aufrufer ewig (Beleg German 16.12.: ☰-Menü ohne Wirkung). (seit 2026-12-16)
//   P* Projektmuster aus code-wache.json
//
// KONFIGURATION <root>/code-wache.json (fehlt sie: Vorgaben; der Hook schweigt dann ganz — Projekt muss zustimmen)
//   { "quellen": ["js"], "endungen": [".js",".mjs"], "ohne": ["node_modules"],
//     "quelleZeit": ["js/tz.js"], "quelleRolle": ["js/role.js"], "quelleDatum": ["js/date-format.js"],
//     "zonenListen": ["js/zones.js"], "rollen": ["teacher","student"], "rollenSchluessel": ["role"],
//     "sammlungen": ["teachers","students"], "fachwort": "time|date|zone|utc|tz|role|money|cent|euro|price|slot",
//     "d1Ignorieren": ["init"], "d2MinToken": 30, "fenster": 70, "aus": ["Z2"],
//     "spiegel": ["functions/shared/", "functions/", "js/"],   (gleicher Dateiname in diesen Ordnern = gewollter Spiegel, Kategorie S)
//     "felderQuellen": ["js/profile-fields.js"], "felder": ["extraFeld"],   (F: Feldliste = Text-Werte der Dateien + felder; leer = F aus)
//     "erlaubtJeRegel": { "Z3": ["functions/"] },            („/“ am Ende = ganzer Ordner, „*“ am Ende = Anfang des Pfads)
//     "muster": [{ "id": "P1", "re": "…", "text": "…", "erlaubt": ["js/x.js"] }],
//     "cssNamenQuellen": ["css/fonts.css"] }   (B2: Dateien, deren @font-face/@keyframes alle nutzen dürfen)
// AUSNAHMEN <root>/code-wache.allow.txt   je Zeile „REGEL | datei | ausschnitt-oder-*  # Grund“ (Grund Pflicht).
//   Einträge ohne Treffer werden gemeldet (A9). BASELINE <root>/code-wache.baseline.json: Altbestand, nur NEUE
//   Funde zählen (Ratsche). Die Baseline wird nur kleiner: wer einen Altfund behebt, schreibt sie neu.
// GRENZEN (stehen auch im Bericht): Muster auf Quelltext ohne Kommentare, kein Datenfluss. Z1 prüft nur, ob im
//   Aufruf „timeZone“ steht; ein Options-Objekt aus einer Variable gilt als ohne Zone. D2/D3 sind Type-2-Klone
//   (Namen umbenannt), keine sinngleichen Umschreibungen. R4 (Werte-Rolle: UTC/Wanduhr, Cent/Euro) prüft die
//   Namensregel §35 Nr. 4, nicht dieses Werkzeug.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

// ─── Lexer: Kommentare entfernen, Token liefern ──────────────────────────────────────────────────────────────────
const KEYWORDS = new Set(('break case catch class const continue debugger default delete do else export extends ' +
  'finally for function if import in instanceof let new return super switch this throw try typeof var void while ' +
  'with yield async await static get set of null undefined true false').split(' '));
const REGEX_BEFORE = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw',
  'yield', 'await', 'instanceof']);

/** Rolle: Quelltext → { code (Kommentare durch Leerzeichen ersetzt, Zeilen bleiben), tokens [{t,v,l}] }. */
export function lex(src) {
  const out = src.split('');
  const tokens = [];
  let i = 0; let line = 1; let lastSig = ''; let lastWord = '';
  const tplStack = []; // Brace-Tiefe je offenem `${`
  let depth = 0;
  const blank = (a, b) => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  const push = (t, v) => { tokens.push({ t, v, l: line }); lastSig = t === 'p' ? v : 'x'; lastWord = t === 'id' ? v : ''; };
  const readTemplate = () => { // ab hinter `
    const startLine = line; let raw = '`';
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { raw += src.slice(i, i + 2); i += 2; continue; }
      if (c === '\n') line++;
      if (c === '`') { i++; raw += '`'; tokens.push({ t: 's', v: raw, l: startLine }); lastSig = 'x'; lastWord = ''; return; }
      if (c === '$' && src[i + 1] === '{') { tokens.push({ t: 's', v: raw, l: startLine }); i += 2; tplStack.push(depth); depth++; push('p', '${'); return; }
      raw += c; i++;
    }
  };
  while (i < src.length) {
    const c = src[i]; const n = src[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && n === '/') { const e = src.indexOf('\n', i); const end = e < 0 ? src.length : e; blank(i, end); i = end; continue; }
    if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); const end = e < 0 ? src.length : e + 2; for (let k = i; k < end; k++) if (src[k] === '\n') line++; blank(i, end); i = end; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1; while (j < src.length && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; }
      push('s', src.slice(i, j + 1)); i = j + 1; continue;
    }
    if (c === '`') { i++; readTemplate(); continue; }
    if (c === '/') {
      const isRegex = lastSig === '' || (lastSig !== 'x' && !')]'.includes(lastSig) && lastSig !== '}') || REGEX_BEFORE.has(lastWord);
      if (isRegex) {
        let j = i + 1; let cls = false;
        while (j < src.length && src[j] !== '\n') { const d = src[j]; if (d === '\\') { j += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; j++; }
        j++; while (/[a-z]/i.test(src[j] || '')) j++;
        push('r', src.slice(i, j)); i = j; continue;
      }
    }
    if (/[A-Za-z_$]/.test(c)) { let j = i + 1; while (/[\w$]/.test(src[j] || '')) j++; push('id', src.slice(i, j)); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(n || ''))) { let j = i + 1; while (/[\w.]/.test(src[j] || '')) j++; push('n', src.slice(i, j)); i = j; continue; }
    if (c === '{') { depth++; push('p', '{'); i++; continue; }
    if (c === '}') {
      if (tplStack.length && tplStack[tplStack.length - 1] === depth - 1) { tplStack.pop(); depth--; push('p', '}'); i++; readTemplate(); continue; }
      depth--; push('p', '}'); i++; continue;
    }
    const three = src.slice(i, i + 3); const two = src.slice(i, i + 2);
    const op = ['===', '!==', '...', '**=', '>>>', '&&=', '||=', '??='].includes(three) ? three
      : ['=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '**'].includes(two) ? two : c;
    push('p', op); i += op.length;
  }
  return { code: out.join(''), tokens };
}

// ─── Konfiguration ───────────────────────────────────────────────────────────────────────────────────────────────
const VORGABE = {
  quellen: ['.'], endungen: ['.js', '.mjs', '.cjs'], ohne: ['node_modules', '.git', 'vendor', 'dist', 'build', 'coverage'],
  quelleZeit: [], quelleRolle: [], quelleDatum: [], zonenListen: [], rollen: ['teacher', 'student'],
  rollenSchluessel: ['role', 'userRole', 'activeRole', 'currentRole'], sammlungen: [],
  fachwort: 'time|date|zone|utc|tz|role|money|cent|euro|price|slot|currency|amount',
  d1Ignorieren: ['constructor', 'init', 'initialize', 'render', 'destroy', 'cleanup', 'show', 'hide', 'open', 'close',
    'toggle', 'update', 'refresh', 'load', 'reset', 'setup', 'handleClick', 'onClick', 'escapeHtml', 't'],
  d2MinToken: 30, fenster: 70, aus: [], muster: [],
  vertragHtml: ['.'], vertragSender: [],   // V und D: HTML-Seiten (Ordner, nicht rekursiv) voll mit; Ordner, die nur als Sender zählen
  paarAnteil: 0.3, paarFenster: 20, paarMinToken: 60,   // D4: Anteil gleicher Token im kleineren Teil des Rollen-Paars
  cssNamenQuellen: [],   // B2: geteilte Quelle für Schrift- und Animationsnamen (z. B. css/fonts.css)
};
function ladeKonfig(root) {
  const f = path.join(root, 'code-wache.json');
  const eigen = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  const cfg = { ...VORGABE, ...(eigen || {}) };
  cfg.d1Ignorieren = [...new Set([...VORGABE.d1Ignorieren, ...((eigen && eigen.d1Ignorieren) || [])])];
  cfg.vorhanden = !!eigen;
  return cfg;
}

function dateienIn(root, cfg) {
  const liste = [];
  const walk = (abs) => {
    for (const f of readdirSync(abs)) {
      if (cfg.ohne.includes(f) || f.startsWith('.')) continue;
      const p = path.join(abs, f); const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (cfg.endungen.some((e) => f.endsWith(e)) && !f.endsWith('.min.js')) liste.push(rel(root, p));
    }
  };
  for (const q of cfg.quellen) { const abs = path.join(root, q); if (existsSync(abs)) statSync(abs).isDirectory() ? walk(abs) : liste.push(rel(root, abs)); }
  return [...new Set(liste)].sort();
}
const rel = (root, p) => path.relative(root, p).replace(/\\/g, '/');
const imScope = (root, cfg, relPath) => cfg.quellen.some((q) => q === '.' || relPath === q || relPath.startsWith(q.replace(/\/$/, '') + '/'))
  && cfg.endungen.some((e) => relPath.endsWith(e)) && !relPath.split('/').some((s) => cfg.ohne.includes(s));

// ─── Musterregeln Z / R / P (zeilenweise auf Code ohne Kommentare) ──────────────────────────────────────────────
/** Rolle: Text von Position p (auf „(“) bis zur passenden „)“. */
function argsAb(code, p) {
  let d = 0; for (let k = p; k < code.length && k < p + 2000; k++) { if (code[k] === '(') d++; else if (code[k] === ')') { d--; if (d === 0) return code.slice(p + 1, k); } }
  return code.slice(p + 1, p + 400);
}
const zeileVon = (code, idx) => { let n = 1; for (let k = 0; k < idx; k++) if (code.charCodeAt(k) === 10) n++; return n; };

function musterRegeln(cfg) {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rollen = cfg.rollen.map(esc).join('|');
  const schl = cfg.rollenSchluessel.map(esc).join('|');
  const samml = cfg.sammlungen.length ? cfg.sammlungen.map(esc).join('|') : null;
  const regeln = [
    { id: 'Z1', quelle: cfg.quelleZeit, text: 'Datum/Zeit ohne timeZone formatiert (Gerätezone statt Profil-Zone)',
      re: /new\s+Intl\.DateTimeFormat\s*\(|\.toLocale(?:Date|Time)?String\s*\(/g,
      pruef: (code, m) => { const a = argsAb(code, m.index + m[0].length - 1); if (/\btimeZone\b/.test(a)) return false;
        const opt = /,\s*([A-Za-z_$][\w$]*)\s*$/.exec(a);   // Optionen als Variable: deren Definition davor ansehen
        if (opt && new RegExp(`\\b${opt[1]}\\s*=\\s*\\{[^}]*\\btimeZone\\b`).test(code.slice(Math.max(0, m.index - 1500), m.index))) return false;
        if (m[0].includes('Intl') && !/,/.test(a) && !/^\s*\)\s*\.\s*format/.test(code.slice(m.index + m[0].length + a.length))) return false; // nur Prüfung der Sprache
        if (m[0].includes('toLocaleString')) { const vor = code.slice(Math.max(0, m.index - 60), m.index); return /(date|time|Date|Time|\bts|At|\bd)\s*\)?\s*$/.test(vor) || /hour|minute|day|month|year|weekday/.test(a); }
        return true; } },
    { id: 'Z2', quelle: cfg.quelleZeit, text: 'Ortszeit des Geräts (get/set ohne UTC)',
      re: /\.(?:get|set)(?:Hours|Minutes|Day|Date|Month|FullYear)\s*\(/g },
    { id: 'Z3', quelle: cfg.quelleZeit.concat(cfg.quelleDatum), text: '„heute“ als UTC-Tag (toISOString abgeschnitten) statt Tag in der Profil-Zone',
      re: /(?:new\s+Date\s*\(\s*(?:Date\.now\s*\(\s*\))?\s*\)|\b(?:now|today|heute|jetzt)\w*)\s*\.toISOString\s*\(\s*\)\s*(?:\.(?:slice|substring|substr)\s*\(\s*0\s*,\s*10\s*\)|\.split\s*\(\s*['"`]T['"`]\s*\))/g },
    { id: 'Z4', quelle: cfg.quelleZeit, text: 'new Date aus Datum+Uhrzeit ohne Zone (wird in Gerätezone gelesen)',
      re: /new\s+Date\s*\(/g,
      pruef: (code, m) => { const a = argsAb(code, m.index + m[0].length - 1);
        if (/T\$\{|['"`][^'"`]*\dT|['"`]T['"`]|T['"`]\s*\+|\+\s*['"`]T/.test(a)) return !/Z['"`]|[+-]\d\d:?\d\d['"`]|Z\s*\$|['"`]Z/.test(a);
        let d = 0; let kommas = 0; for (const ch of a) { if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) d--; else if (ch === ',' && d === 0) kommas++; }
        return kommas >= 2; } },
    { id: 'Z5', quelle: cfg.quelleZeit.concat(cfg.zonenListen), text: 'feste Zone als Text (Rückfall auf eine Stadt?)',
      re: /['"`](?:Europe|America|Asia|Africa|Australia|Pacific|Atlantic|Indian|Antarctica)\/[A-Za-z_+-]+['"`]/g },
    { id: 'Z6', quelle: cfg.quelleZeit, text: 'eigene Zeitzonen-Rechnung (gehört in die Zeit-Quelle)',
      re: /\.formatToParts\s*\(|\.getTimezoneOffset\s*\(|\btimeZoneName\s*:|Math\.(?:round|floor|trunc)\s*\([^)]*(?:3600000|36e5|3\.6e6|60\s*\*\s*60\s*\*\s*1000)/g },
    { id: 'Z7', quelle: cfg.quelleDatum, text: 'Datumsformat von Hand (- ↔ _)',
      re: /\.replace(?:All)?\s*\(\s*(?:\/-\/g|['"]-['"])\s*,\s*['"]_['"]|\.replace(?:All)?\s*\(\s*(?:\/_\/g|['"]_['"])\s*,\s*['"]-['"]/g },
    { id: 'R1', quelle: cfg.quelleRolle, text: 'feste Rolle als Rückfall/Vorgabe',
      re: new RegExp(`(?:\\|\\||\\?\\?)\\s*['"\`](?:${rollen})['"\`]|\\brole\\w*\\s*(?:=|:|===?|!==?)\\s*['"\`]auto['"\`]|\\brole\\w*\\s*=\\s*['"\`](?:${rollen})['"\`]\\s*[,)]`, 'gi') },
    { id: 'R2', quelle: cfg.quelleRolle, text: 'Rolle direkt aus dem Speicher statt aus der Rollen-Quelle',
      re: new RegExp(`(?:local|session)Storage\\.getItem\\s*\\(\\s*['"\`](?:${schl})['"\`]`, 'g') },
  ];
  regeln.push({ id: 'G1', quelle: [], text: 'stille Grenze: limit(N) ohne „Mehr laden“ und ohne Prüfung, ob N erreicht ist',
    re: /\b(?:limit|limitToLast)\s*\(/g,
    pruef: (code, m) => { const a = argsAb(code, m.index + m[0].length - 1).trim();
      if (!a || /^[01]$/.test(a)) return false;                                       // Existenz-Prüfung / leer
      const nach = code.slice(m.index + m[0].length + a.length, m.index + m[0].length + a.length + 40);
      if (/^\s*\)\s*\{/.test(nach)) return false;                                      // Methoden-Definition limit(n) { … }
      if (/\b(?:startAfter|endBefore|startAt|endAt|offset)\s*\(/.test(code)) return false; // Weiterblättern in der Datei
      // „Grenze erreicht“ wird erkannt: .size/.length gegen N verglichen (auch limit(N + 1) → N; size < N = Schleifenende)
      const namen = [a, (/^(.+?)\s*\+\s*1$/.exec(a) || [])[1]].filter((n) => n && /^[A-Za-z_$][\w$.]*$|^\d+$/.test(n));
      for (const n of namen) { const x = n.replace(/[.$]/g, '\\$&');
        if (new RegExp(`\\.(?:size|length)\\s*(?:[<>]=?|[!=]==?)\\s*${x}(?![\\w$])`).test(code)
          || new RegExp(`(?<![\\w$.])${x}\\s*(?:[<>]=?|[!=]==?)\\s*[\\w$.]+\\.(?:size|length)\\b`).test(code)) return false; }
      return true; } });
  if (samml) regeln.push({ id: 'R3', quelle: cfg.quelleRolle, text: 'Sammlung aus der Rolle von Hand gewählt',
    re: new RegExp(`\\?\\s*['"\`](?:${samml})['"\`]\\s*:\\s*['"\`](?:${samml})['"\`]|\\$\\{\\s*\\w*role\\w*\\s*\\}s\\b`, 'gi') });
  for (const p of cfg.muster) regeln.push({ id: p.id, quelle: p.erlaubt || [], text: p.text, re: new RegExp(p.re, p.flags || 'g') });
  for (const r of regeln) r.quelle = r.quelle.concat((cfg.erlaubtJeRegel || {})[r.id] || []);
  return regeln.filter((r) => !cfg.aus.includes(r.id));
}

const passt = (liste, datei) => liste.some((q) => q === datei || (q.endsWith('/') && datei.startsWith(q)) || (q.endsWith('*') && datei.startsWith(q.slice(0, -1))));
function musterFunde(datei, code, srcZeilen, regeln) {
  const funde = [];
  for (const r of regeln) {
    if (passt(r.quelle, datei)) continue;
    r.re.lastIndex = 0; let m;
    while ((m = r.re.exec(code))) {
      if (r.pruef && !r.pruef(code, m)) continue;
      const z = zeileVon(code, m.index);
      const text = (srcZeilen[z - 1] || '').trim().slice(0, 140);
      funde.push({ regel: r.id, datei, zeile: z, text, was: r.text, key: `${r.id}|${datei}|${text.replace(/\s+/g, ' ')}` });
    }
  }
  return funde;
}

// ─── Doppeltes: D1 Namen, D2 Körper, D3 Blöcke ──────────────────────────────────────────────────────────────────
const NICHT_NAME = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'with', 'super', 'import']);
/** Rolle: Funktionen einer Datei aus Token: [{name, line, top, body:[start,end]}]. */
function funktionen(tokens) {
  const res = []; let depth = 0;
  const matchClose = (k, open, close) => { let d = 0; for (let j = k; j < tokens.length; j++) { if (tokens[j].v === open) d++; else if (tokens[j].v === close) { d--; if (d === 0) return j; } } return -1; };
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (t.v === '{' || t.v === '${') { depth++; continue; } if (t.v === '}') { depth--; continue; }
    if (t.t !== 'id' || KEYWORDS.has(t.v) && t.v !== 'get' && t.v !== 'set') continue;
    let name = null; let paren = -1; let arrow = false;
    const prev = tokens[k - 1] || {}; const nx = tokens[k + 1] || {};
    if (prev.v === 'function' && nx.v === '(') { name = t.v; paren = k + 1; }
    else if ((nx.v === '=' || nx.v === ':') && tokens[k + 2]) {
      let j = k + 2; if (tokens[j].v === 'async') j++;
      if (tokens[j].v === 'function') { j++; if (tokens[j] && tokens[j].t === 'id') j++; if (tokens[j] && tokens[j].v === '(') { name = t.v; paren = j; } }
      else if (tokens[j].v === '(') { const c = matchClose(j, '(', ')'); if (c > 0 && tokens[c + 1] && tokens[c + 1].v === '=>') { name = t.v; paren = j; arrow = true; } }
      else if (tokens[j].t === 'id' && tokens[j + 1] && tokens[j + 1].v === '=>') { name = t.v; arrow = true; paren = -2; }
    } else if (nx.v === '(' && !NICHT_NAME.has(t.v) && ['{', '}', ';', ','].concat(['static', 'async', 'get', 'set']).includes(prev.v) && prev.v !== undefined) {
      const c = matchClose(k + 1, '(', ')'); if (c > 0 && tokens[c + 1] && tokens[c + 1].v === '{') { name = t.v; paren = k + 1; }
    }
    if (!name) continue;
    let b;
    if (paren === -2) b = k + 4; else { const c = matchClose(paren, '(', ')'); if (c < 0) continue; b = arrow ? c + 2 : c + 1; }
    if (!tokens[b] || tokens[b].v !== '{') continue;
    const e = matchClose(b, '{', '}'); if (e < 0) continue;
    if (res.some((r) => r.body[0] === b)) continue; // x = function x() {…}: ein Körper, nicht zwei
    const vor = tokens.slice(Math.max(0, k - 3), k).map((x) => x.v);
    let weiter = false; for (let j = b; j < e; j++) if (tokens[j].v === name && tokens[j - 1].v === '.' && tokens[j + 1] && tokens[j + 1].v === '(') { weiter = true; break; }
    res.push({ name, line: t.l, top: depth === 0 || vor.includes('export'), body: [b, e], weiter: weiter && e - b < 40 });
  }
  return res;
}
/** Rolle: Token → Klon-Form (Namen und Werte umbenannt, Eigenschaften nach „.“ bleiben). */
const norm = (tokens, a, b) => { const o = []; for (let k = a; k <= b; k++) { const t = tokens[k]; o.push(t.t === 'id' ? (KEYWORDS.has(t.v) || (tokens[k - 1] && tokens[k - 1].v === '.') ? t.v : 'I') : t.t === 'n' ? 'N' : t.t === 's' || t.t === 'r' ? 'S' : t.v); } return o; };

function doppelFunde(index, cfg, betroffen) {
  const funde = [];
  // S: Browser-Spiegel einer Server-Datei (gleicher Dateiname unter den Ordnern aus cfg.spiegel), ein Test vergleicht beide
  const basis = (d) => { for (const pre of (cfg.spiegel || []).slice().sort((a, b) => b.length - a.length)) if (d.startsWith(pre)) return d.slice(pre.length).replace(/\.(mjs|cjs|js)$/, ''); return null; };
  const spiegel = (liste) => { const b = [...new Set(liste)].map(basis); return b.every((x) => x !== null && x === b[0]); };
  const fach = new RegExp(cfg.fachwort, 'i');
  // D1
  const namen = new Map();
  for (const [datei, f] of index) for (const fn of f.fns) {
    if (cfg.d1Ignorieren.includes(fn.name) || fn.name.length < 4 || fn.weiter) continue; // dünne Weiterleitung an die Quelle = gewollt
    if (!fn.top && !fach.test(fn.name)) continue;
    if (!namen.has(fn.name)) namen.set(fn.name, []);
    namen.get(fn.name).push({ datei, line: fn.line });
  }
  for (const [name, orte] of namen) {
    const dateien = [...new Set(orte.map((o) => o.datei))];
    if (dateien.length < 2 || !dateien.some((d) => betroffen(d)) || spiegel(dateien)) continue;
    const o = orte[0];
    funde.push({ regel: 'D1', datei: o.datei, zeile: o.line, text: `${name}() in ${dateien.length} Dateien: ${orte.map((x) => `${x.datei}:${x.line}`).join(', ')}`,
      was: 'gleicher Funktionsname in mehreren Dateien — eine Quelle?', key: `D1|${name}|${dateien.sort().join(',')}` });
  }
  // D2
  const koerper = new Map();
  for (const [datei, f] of index) for (const fn of f.fns) {
    const n = norm(f.tokens, fn.body[0], fn.body[1]); if (n.length < cfg.d2MinToken) continue;
    const h = n.join(' '); if (!koerper.has(h)) koerper.set(h, []);
    koerper.get(h).push({ datei, line: fn.line, name: fn.name, len: n.length });
  }
  const d2Bereiche = new Set();
  for (const [h, orte] of koerper) {
    if (orte.length < 2 || !orte.some((o) => betroffen(o.datei)) || spiegel(orte.map((o) => o.datei))) continue;
    for (const o of orte) d2Bereiche.add(`${o.datei}:${o.line}`);
    const o = orte[0];
    funde.push({ regel: 'D2', datei: o.datei, zeile: o.line, text: `${orte.length}× gleicher Körper (${o.len} Token): ${orte.map((x) => `${x.name}@${x.datei}:${x.line}`).join(', ')}`,
      was: 'gleicher Funktionskörper an mehreren Stellen — in eine Quelle ziehen', key: `D2|${hash(h)}|${[...new Set(orte.map((x) => x.datei))].sort().join(',')}` });
  }
  // D3 (Rabin-Karp über Klon-Form, nur zwischen verschiedenen Dateien)
  const W = cfg.fenster; const P = 1000000007; const B = 257; let powW = 1; for (let k = 1; k < W; k++) powW = (powW * B) % P;
  const tokId = new Map(); const id = (s) => { let v = tokId.get(s); if (v === undefined) { v = tokId.size + 1; tokId.set(s, v); } return v; };
  // Import-/Export-Listen und require-Zeilen zählen nicht (sie sehen nach dem Umbenennen alle gleich aus)
  const ohneImporte = (toks) => { const o = []; for (let k = 0; k < toks.length; k++) {
    const t = toks[k]; const vor = toks[k - 1];
    const start = (t.v === 'import' && (toks[k + 1] || {}).v !== '(') || (t.v === 'export' && (toks[k + 1] || {}).v === '{') ;
    if (start && (!vor || [';', '}', ')'].includes(vor.v) || vor.l < t.l)) { while (k < toks.length && toks[k].v !== ';' && !(toks[k].t === 's' && toks[k - 1] && toks[k - 1].v === 'from')) k++; continue; }
    o.push(t); } return o; };
  const seqs = []; for (const [datei, f] of index) { const tok = ohneImporte(f.tokens); const s = norm(tok, 0, tok.length - 1); seqs.push({ datei, n: s.map(id), s, tok }); }
  const erstes = new Map(); const paare = new Map();
  seqs.forEach((s, si) => {
    if (s.n.length < W) return; let h = 0; for (let k = 0; k < W; k++) h = (h * B + s.n[k]) % P;
    let k = 0;
    while (k + W <= s.n.length) {
      const hit = erstes.get(h);
      if (hit === undefined) erstes.set(h, [si, k]);
      else if (hit[0] !== si) {
        const o = seqs[hit[0]]; let len = 0;
        while (k + len < s.n.length && hit[1] + len < o.n.length && s.n[k + len] === o.n[hit[1] + len]) len++;
        if (len >= W && (betroffen(s.datei) || betroffen(o.datei)) && !spiegel([s.datei, o.datei])) {
          const a = `${o.datei}:${o.tok[hit[1]].l}-${o.tok[hit[1] + len - 1].l}`; const b2 = `${s.datei}:${s.tok[k].l}-${s.tok[k + len - 1].l}`;
          if (!d2Bereiche.has(`${o.datei}:${o.tok[hit[1]].l}`)) {
            const key = `D3|${hash(s.s.slice(k, k + W).join(' '))}|${[o.datei, s.datei].sort().join(',')}`;
            if (!paare.has(key)) paare.set(key, { regel: 'D3', datei: s.datei, zeile: s.tok[k].l, text: `${len} Token gleich: ${a} ↔ ${b2}`, was: 'kopierter Block — Baustein bilden', key });
          }
          const ziel = k + Math.max(1, len - W + 1);
          while (k < ziel) { if (k + W < s.n.length) h = ((h - s.n[k] * powW % P + P) * B + s.n[k + W]) % P; k++; }
          continue;
        }
      }
      if (k + W < s.n.length) h = ((h - s.n[k] * powW % P + P) * B + s.n[k + W]) % P;
      k++;
    }
  });
  funde.push(...paare.values());
  funde.push(...paarFunde(index, cfg, betroffen));
  return funde;
}
/**
 * D4 Rollen-Paar: Dateien, deren Pfad sich nur im Rollenwort unterscheidet (cfg.rollen, auch Mehrzahl), werden
 * verglichen. Anteil = Token des kleineren Teils, die in einem gleichen Fenster (Klon-Form, paarFenster Token)
 * im anderen Teil vorkommen. Beleg myLangSite 10.12.: student-wallet.html / teacher-wallet.html, zwei Inline-Skripte
 * zu 9x % gleich, Filter-Fehler nur in einer Kopie behoben.
 */
function paarFunde(index, cfg, betroffen) {
  const [a, b] = cfg.rollen || []; if (!a || !b) return [];
  const tausch = (d) => d.replace(new RegExp(`${a}|${b}`, 'g'), (m) => (m === a ? b : a));
  const formen = new Map();
  const form = (d) => { if (!formen.has(d)) { const t = index.get(d).tokens; formen.set(d, norm(t, 0, t.length - 1)); } return formen.get(d); };
  const W = cfg.paarFenster; const funde = [];
  const fenster = (s) => { const set = new Set(); for (let k = 0; k + W <= s.length; k++) set.add(s.slice(k, k + W).join(' ')); return set; };
  for (const d of index.keys()) {
    const p = tausch(d); if (p === d || !index.has(p) || d > p || !(betroffen(d) || betroffen(p))) continue;
    if (!index.get(d).tokens.length || !index.get(p).tokens.length) continue;
    let [klein, gross] = [form(d), form(p)]; if (klein.length > gross.length) [klein, gross] = [gross, klein];
    if (klein.length < cfg.paarMinToken) continue;
    const g = fenster(gross); const gedeckt = new Uint8Array(klein.length);
    for (let k = 0; k + W <= klein.length; k++) if (g.has(klein.slice(k, k + W).join(' '))) gedeckt.fill(1, k, k + W);
    const anteil = gedeckt.reduce((x, y) => x + y, 0) / klein.length;
    if (anteil <= cfg.paarAnteil) continue;
    funde.push({ regel: 'D4', datei: d, zeile: 1, text: `${Math.round(anteil * 100)} % gleich (${klein.length} Token im kleineren Teil): ${d} ↔ ${p}`,
      was: 'Rollen-Paar ist eine Kopie — ein Baustein für beide Rollen, Unterschiede als Einstellung', key: `D4|${[d, p].sort().join(',')}` });
  }
  return funde;
}
// ─── Vertrag: V1 Empfänger liest Feld, das kein Sender schickt; V2 eigenes Ereignis ohne Sender ─────────────────
// Sender:    new CustomEvent('name', { detail: { a, b: x } })  ·  new Event('name') (schickt kein detail)
// Empfänger: addEventListener('name', (e) => … e.detail.a / e.detail?.a / const { a } = e.detail / const d = e.detail; d.a)
// Unbekannt (zählt als „schickt alles“): detail aus Variable, Spread, berechneter Name. Empfänger mit benanntem
// Handler (this.onX) werden nicht gelesen. Native Ereignisse (nur Kleinbuchstaben) bekommen kein V2.
const NATIV_GROSS = /^(DOM|MS|webkit|moz)/;
function vertragsTeile(tokens) {
  const sender = []; const empf = []; const nennt = new Set();
  const close = (k, open, cl) => { let d = 0; for (let j = k; j < tokens.length; j++) { if (tokens[j].v === open || (open === '{' && tokens[j].v === '${')) d++; else if (tokens[j].v === cl) { d--; if (d === 0) return j; } } return -1; };
  const str = (t) => t && t.t === 's' && !/\$\{/.test(t.v) ? t.v.slice(1, -1) : null;
  /** Schlüssel eines Objekt-Literals ab „{“ bei k: Set oder null (= unbekannt, z. B. Spread). */
  const objSchluessel = (k) => {
    const e = close(k, '{', '}'); if (e < 0) return null; const s = new Set(); let d = 0;
    for (let j = k; j <= e; j++) {
      const t = tokens[j]; if (t.v === '{' || t.v === '[' || t.v === '(' || t.v === '${') { d++; continue; } if (t.v === '}' || t.v === ']' || t.v === ')') { d--; continue; }
      if (d !== 1) continue;
      if (t.v === '...') return null;
      const vor = tokens[j - 1].v; const nach = (tokens[j + 1] || {}).v;
      if ((vor === '{' || vor === ',') && (t.t === 'id' || t.t === 's' || t.t === 'n') && [':', ',', '}', '('].includes(nach)) s.add(t.t === 's' ? t.v.slice(1, -1) : t.v);
      if ((vor === '{' || vor === ',') && t.v === '[') return null;
    }
    return s;
  };
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (t.v === 'new' && tokens[k + 1] && (tokens[k + 1].v === 'CustomEvent' || tokens[k + 1].v === 'Event') && (tokens[k + 2] || {}).v === '(') {
      const name = str(tokens[k + 3]); if (!name) continue;
      let keys = new Set();
      if (tokens[k + 1].v === 'CustomEvent' && (tokens[k + 4] || {}).v === ',') {
        const o = tokens[k + 5];
        if (!o || o.v !== '{') keys = null;
        else { const e = close(k + 5, '{', '}'); keys = new Set(); let d = 0; let gefunden = false;
          for (let j = k + 5; j <= e; j++) { const x = tokens[j]; if (['{', '[', '(', '${'].includes(x.v)) { d++; continue; } if (['}', ']', ')'].includes(x.v)) { d--; continue; }
            if (d !== 1) continue; if (x.v === '...') { keys = null; break; }
            if (x.v === 'detail' && ['{', ','].includes(tokens[j - 1].v)) { gefunden = true; const nx = tokens[j + 1];
              keys = nx && nx.v === ':' && tokens[j + 2] && tokens[j + 2].v === '{' ? objSchluessel(j + 2) : null; break; } }
          if (keys && !gefunden) keys = new Set(); }
      }
      sender.push({ name, keys, line: t.l });
    }
    if (t.t === 's' && !(tokens[k - 2] && tokens[k - 2].v === 'addEventListener')) { const v = str(t); if (v && v.length < 60) nennt.add(v); }
    if (t.v === 'addEventListener' && (tokens[k + 1] || {}).v === '(') {
      const name = str(tokens[k + 2]); if (!name || (tokens[k + 3] || {}).v !== ',') continue;
      const ziel = (tokens[k - 1] || {}).v === '.' ? (tokens[k - 2] || {}).v : 'window';
      const global = ['window', 'document', 'self', 'globalThis'].includes(ziel);
      const ende = close(k + 1, '(', ')'); let j = k + 4; if ((tokens[j] || {}).v === 'async') j++;
      if ((tokens[j] || {}).v === 'function') { j++; if (tokens[j] && tokens[j].t === 'id') j++; }
      let p = null;
      if ((tokens[j] || {}).v === '(') { if (tokens[j + 1] && tokens[j + 1].t === 'id' && [')', ','].includes((tokens[j + 2] || {}).v)) p = tokens[j + 1].v; }
      else if (tokens[j] && tokens[j].t === 'id' && (tokens[j + 1] || {}).v === '=>') p = tokens[j].v;
      const liest = new Map(); // key → Zeile
      if (p && ende > 0) {
        const alias = new Set();
        for (let q = j; q < ende; q++) {
          const a = tokens[q]; if (a.t !== 'id') continue;
          const istDetail = a.v === p && (tokens[q + 1] || {}).v === '.' && (tokens[q + 2] || {}).v === 'detail' && !['.', '?.'].includes((tokens[q - 1] || {}).v);
          if (istDetail) {
            const n1 = tokens[q + 3] || {}; const n2 = tokens[q + 4] || {};
            if ((n1.v === '.' || n1.v === '?.') && n2.t === 'id') liest.set(n2.v, n2.l);
            if ((n1.v === '?.' || n1.v === '[') && (n2.t === 's' || (n2.v === '[' && tokens[q + 5] && tokens[q + 5].t === 's'))) { const s = n2.t === 's' ? n2 : tokens[q + 5]; liest.set(s.v.slice(1, -1), s.l); }
            if ((tokens[q - 1] || {}).v === '=' && (tokens[q - 2] || {}).v === '}') { // const { a, b: x } = e.detail
              let d = 0; let s = q - 2; for (; s >= 0; s--) { if (tokens[s].v === '}') d++; else if (tokens[s].v === '{') { d--; if (d === 0) break; } }
              const ks = objSchluessel(s); if (ks) for (const kk of ks) liest.set(kk, a.l);
            }
            if ((tokens[q - 1] || {}).v === '=' && (tokens[q - 2] || {}).t === 'id' && ['const', 'let', 'var'].includes((tokens[q - 3] || {}).v)) alias.add(tokens[q - 2].v);
          } else if (alias.has(a.v) && ['.', '?.'].includes((tokens[q + 1] || {}).v) && (tokens[q + 2] || {}).t === 'id' && !['.', '?.'].includes((tokens[q - 1] || {}).v)) liest.set(tokens[q + 2].v, tokens[q + 2].l);
        }
      }
      empf.push({ name, liest, line: t.l, global });
    }
  }
  return { sender, empf, nennt };
}
/** Rolle: <script>-Inhalte einer HTML-Datei; alles andere wird Leerraum, Zeilen bleiben (für lex und Zeilennummern). */
export function htmlSkripte(src) {
  const out = src.replace(/[^\n]/g, ' ').split('');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while ((m = re.exec(src))) {
    if (/\bsrc\s*=/.test(m[1]) || /type\s*=\s*["']?(?!module|text\/javascript|application\/javascript)[\w/+-]+/i.test(m[1])) continue;
    const a = m.index + m[0].indexOf('>') + 1; for (let k = 0; k < m[2].length; k++) out[a + k] = src[a + k];
  }
  return out.join('');
}
/**
 * V1: liest der Empfänger Felder, muss JEDER Sender mit bekannten Feldern mindestens eines davon schicken — sonst
 *     erfährt der Empfänger von diesem Sender nichts (Beleg myLangSite 10.12.: Kalender las blockedUserId, Chat und
 *     Sperr-Dienst schickten blockedUid). Dazu: ein gelesenes Feld, das KEIN Sender schickt.
 * V2: ein eigenes Ereignis (Name mit Großbuchstabe oder „:“) auf window/document hat keinen Sender, und der Name
 *     steht auch sonst nirgends als Text (Konstanten-Tabelle) → toter Empfänger.
 */
function vertragFunde(index, betroffen) {
  const sendet = new Map(); const nennt = new Set();
  for (const [datei, f] of index) {
    for (const n of f.vertrag.nennt) nennt.add(n);
    for (const s of f.vertrag.sender) { if (!sendet.has(s.name)) sendet.set(s.name, []); sendet.get(s.name).push({ ...s, ort: `${datei}:${s.line}` }); }
  }
  const funde = [];
  for (const [datei, f] of index) {
    if (!betroffen(datei) || f.nurSender) continue;
    for (const r of f.vertrag.empf) {
      const s = sendet.get(r.name);
      if (!s) {
        if (r.global && /[A-Z:]/.test(r.name) && !NATIV_GROSS.test(r.name) && !nennt.has(r.name)) funde.push({ regel: 'V2', datei, zeile: r.line, text: `'${r.name}' wird empfangen, aber nirgends gesendet`,
          was: 'eigenes Ereignis ohne Sender — toter Empfänger oder Sender unter anderem Namen', key: `V2|${datei}|${r.name}` });
        continue;
      }
      if (!r.liest.size || s.some((x) => x.keys === null)) continue;
      const alle = new Set(s.flatMap((x) => [...x.keys]));
      const gelesen = [...r.liest.keys()];
      for (const k of gelesen) if (!alle.has(k)) funde.push({ regel: 'V1', datei, zeile: r.liest.get(k),
        text: `'${r.name}' liest detail.${k}; kein Sender schickt es (${s.map((x) => x.ort).slice(0, 4).join(', ')})`,
        was: 'Empfänger liest ein Feld, das kein Sender schickt (Vertrag gebrochen)', key: `V1|${datei}|${r.name}|${k}` });
      for (const x of s) if (x.keys.size && !gelesen.some((k) => x.keys.has(k))) funde.push({ regel: 'V1', datei, zeile: r.line,
        text: `'${r.name}' liest {${gelesen.join(', ')}}, Sender ${x.ort} schickt nur {${[...x.keys].join(', ')}}`,
        was: 'Empfänger liest ein Feld, das kein Sender schickt (Vertrag gebrochen)', key: `V1|${datei}|${r.name}|${x.ort.split(':')[0]}` });
    }
  }
  return funde;
}

// ─── Feldnamen: F1 Feld in anderer Schreibweise als die Feldliste; F2 Feldliste mit zwei Formen ──────────────────
// Feldliste = Text-Werte (Bezeichner-Form) aus den Dateien in felderQuellen plus felder aus code-wache.json.
// Schreibweise gleich = Kleinbuchstaben ohne „_“ und „-“ (first_name, firstName, firstname → firstname).
// Gelesen/geschrieben: x.feld, x?.feld, x['feld'], { feld: … } (Schlüssel im Objekt). Kein Datenfluss: welches
// Objekt gemeint ist, weiß die Regel nicht — gleiche Schreibweise anderer Bedeutung (Auth photoURL) → allow.txt.
const feldNorm = (s) => s.toLowerCase().replace(/[_-]/g, '');
const IST_FELD = /^[A-Za-z_$][\w$]*$/;
// Namen der Plattform, die nur zufällig wie ein Feld geschrieben sind (Intl-Option timeZone ≠ Profilfeld timezone).
// Nicht übersprungen: dataset.x, style.x, _privat. Projekt ergänzt mit felderFremd (Grund in felderFremd_grund).
const FELDER_FREMD = ['timeZone'];
/** Rolle: Feldnamen aus einer Listen-Datei (alle Text-Werte in Bezeichner-Form) mit Zeile. */
export function feldListe(src) {
  const out = []; for (const t of lex(src).tokens) if (t.t === 's' && !/\$\{/.test(t.v)) { const v = t.v.slice(1, -1); if (IST_FELD.test(v)) out.push({ name: v, line: t.l }); }
  return out;
}
/** Rolle: benutzte Feldnamen einer Token-Folge: [{ name, line }]. */
function feldNutzung(tokens) {
  const out = [];
  for (let k = 1; k < tokens.length; k++) {
    const t = tokens[k]; const vor = tokens[k - 1].v; const nach = (tokens[k + 1] || {}).v;
    if (t.t === 'id' && (vor === '.' || vor === '?.')) { if (!['dataset', 'style'].includes((tokens[k - 2] || {}).v)) out.push({ name: t.v, line: t.l }); }
    else if (t.t === 's' && vor === '[' && nach === ']') { const v = t.v.slice(1, -1); if (IST_FELD.test(v)) out.push({ name: v, line: t.l }); }
    else if ((t.t === 'id' || t.t === 's') && (vor === '{' || vor === ',') && nach === ':') { const v = t.t === 's' ? t.v.slice(1, -1) : t.v; if (IST_FELD.test(v)) out.push({ name: v, line: t.l }); }
  }
  return out;
}
/**
 * F1: eine Datei nutzt ein Feld, dessen Schreibweise zur Feldliste passt, aber nicht gleich ist (Beleg myLangSite
 *     10.12.: Wallet-Filter las first_name/last_name, die Profile haben nur firstname/lastname → Name leer).
 * F2: die Feldliste selbst hat zwei Formen derselben Schreibweise (created_at und createdAt) → keine eine Form.
 * liste: [{ name, datei, line }]
 */
function felderFunde(index, liste, betroffen, fremd = FELDER_FREMD) {
  const funde = []; const form = new Map(); // norm → { name, datei }
  const quellen = new Set(liste.map((x) => x.datei));
  for (const f of liste) {
    const n = feldNorm(f.name); if (n.length < 4) continue;
    const da = form.get(n);
    if (da && da.name !== f.name) funde.push({ regel: 'F2', datei: f.datei, zeile: f.line, text: `Feldliste hat '${da.name}' (${da.datei}) und '${f.name}'`,
      was: 'zwei Formen desselben Feldes in der Feldliste — eine Form festlegen', key: `F2|${f.datei}|${n}` });
    else if (!da) form.set(n, f);
  }
  if (!form.size) return funde;
  const namen = new Set([...liste.map((x) => x.name), ...fremd]);
  for (const [datei, f] of index) {
    if (!betroffen(datei) || quellen.has(datei) || !f.tokens) continue;
    for (const u of feldNutzung(f.tokens)) {
      if (namen.has(u.name) || u.name.startsWith('_')) continue; const soll = form.get(feldNorm(u.name)); if (!soll) continue;
      funde.push({ regel: 'F1', datei, zeile: u.line, text: `'${u.name}' — die Feldliste kennt nur '${soll.name}' (${soll.datei})`,
        was: 'Feld in anderer Schreibweise als die Feldliste (Leser bekommt leer, Schreiber legt zweite Form an)', key: `F1|${datei}|${u.name}` });
    }
  }
  return funde;
}
// ─── B: Besitz von Dateien zwischen Seiten; L: Lader ohne Fehlerfall (seit 2026-12-16, German Muster M1–M3) ───────
/** Rolle: lokale Stil- und Skript-Dateien einer HTML-Seite, relativ zum Projekt (ohne ?v=, ohne fremde Hosts). */
export function seitenDateien(seite, src) {
  const out = []; const dir = path.posix.dirname(seite);
  for (const m of src.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(link|script)\b[^>]*?\b(href|src)\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    if (m[1].toLowerCase() === 'link' && !/rel\s*=\s*["']?stylesheet/i.test(m[0])) continue;
    const u = m[3].split(/[?#]/)[0];
    if (!u || /^([a-z]+:)?\/\//i.test(u) || u.startsWith('data:')) continue;
    out.push(path.posix.normalize(u.startsWith('/') ? u.slice(1) : path.posix.join(dir, u)));
  }
  return out;
}
const stammName = (d) => path.posix.basename(d).replace(/\.(html?|css|js|mjs)$/i, '');
/** Rolle: Schrift- und Animationsnamen einer CSS-Datei: { dekl: Set, nutzt: Set }. */
export function cssNamen(src) {
  const c = src.replace(/\/\*[\s\S]*?\*\//g, ''); const dekl = new Set(); const nutzt = new Set();
  const n = (x) => x.trim().replace(/^["']|["']$/g, '').trim().toLowerCase();
  for (const m of c.matchAll(/@font-face\s*\{[^}]*?font-family\s*:\s*([^;}]+)/gi)) dekl.add(n(m[1]));
  for (const m of c.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)/gi)) dekl.add(n(m[1]));
  const ohneFace = c.replace(/@font-face\s*\{[^}]*\}/gi, '');
  for (const m of ohneFace.matchAll(/(?:^|[;{\s])font(?:-family)?\s*:\s*([^;}]+)/gi)) for (const t of m[1].split(',')) nutzt.add(n(t.replace(/^.*\d[\w%.]*\s+(?=["'\w])/, '')));
  for (const m of ohneFace.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/gi)) for (const t of m[1].split(/[\s,]+/)) if (/^[a-z_-][\w-]*$/i.test(t)) nutzt.add(n(t));
  return { dekl, nutzt };
}
/** Rolle: B1/B2 über alle Seiten. dateien = Map(relPfad -> Inhalt) mit .html und .css. */
export function besitzFunde(dateien, cfg, betroffen) {
  const funde = []; const seiten = [...dateien.keys()].filter((d) => /\.html?$/i.test(d));
  const seitenNamen = new Map(seiten.map((d) => [stammName(d), d]));
  const laedt = new Map(seiten.map((d) => [d, seitenDateien(d, dateien.get(d))]));
  for (const [p, liste] of laedt) for (const f of liste) {
    const eigner = seitenNamen.get(stammName(f));
    if (!eigner || eigner === p || !/\.(css|js|mjs)$/i.test(f)) continue;
    if (!betroffen(p) && !betroffen(f)) continue;
    funde.push({ regel: 'B1', datei: p, zeile: 1, text: `${p} lädt ${f} — die eigene Datei der Seite ${eigner}`,
      was: 'Seite hängt an der Datei einer anderen Seite — eigene Datei oder geteilter Baustein', key: `B1|${p}|${f}` });
  }
  const css = new Map([...dateien].filter(([d]) => d.endsWith('.css')).map(([d, src]) => [d, cssNamen(src)]));
  const zusammen = (a, b) => [...laedt.values()].some((l) => l.includes(a) && l.includes(b));
  for (const [a, na] of css) {
    if ((cfg.cssNamenQuellen || []).includes(a)) continue;
    for (const name of na.dekl) for (const [b, nb] of css) {
      if (b === a || nb.dekl.has(name) || !nb.nutzt.has(name) || !zusammen(a, b)) continue;
      if (!betroffen(a) && !betroffen(b)) continue;
      funde.push({ regel: 'B2', datei: a, zeile: 1, text: `„${name}“ aus ${a} gilt auch in ${b} (zusammen geladen)`,
        was: 'globaler CSS-Name wirkt in fremder Datei — eigenen Namen wählen oder in cssNamenQuellen', key: `B2|${a}|${name}|${b}` });
    }
  }
  return funde;
}
const NICHT_LADER = new Set(['window', 'self', 'document', 'globalThis', 'global', 'this']);
/** Rolle: L1 — onload/'load' an einem Objekt ohne Fehlerfall in derselben Datei. code = Quelltext ohne Kommentare. */
export function laderFunde(datei, code, srcZeilen) {
  const funde = []; const esc = (v) => v.replace(/[.$]/g, '\\$&');
  for (const m of code.matchAll(/([\w$]+(?:\.[\w$]+)*)\s*(?:\.onload\s*=(?!=)|\.addEventListener\(\s*['"]load['"])/g)) {
    const v = m[1]; if (NICHT_LADER.has(v) || /^(window|document)\./.test(v)) continue;
    if (new RegExp(`${esc(v)}\\s*\\.\\s*(onerror\\s*=|addEventListener\\(\\s*['"]error['"])`).test(code)) continue;
    const z = code.slice(0, m.index).split('\n').length;
    funde.push({ regel: 'L1', datei, zeile: z, text: (srcZeilen[z - 1] || '').trim().slice(0, 120),
      was: 'Lader ohne Fehlerfall (onerror fehlt) — Wartende hängen bei Ladefehler', key: `L1|${datei}|${v}|${(srcZeilen[z - 1] || '').trim().replace(/\s+/g, ' ')}` });
  }
  return funde;
}
function besitzDateien(root, cfg) {
  const m = new Map();
  const walk = (abs) => { for (const f of readdirSync(abs)) { if (cfg.ohne.includes(f) || f.startsWith('.')) continue; const p = path.join(abs, f); const st = statSync(p);
    if (st.isDirectory()) walk(p); else if (f.endsWith('.css')) m.set(rel(root, p), readFileSync(p, 'utf8')); } };
  walk(root);
  for (const dir of cfg.vertragHtml || []) { const abs = path.join(root, dir); if (!existsSync(abs)) continue;
    for (const f of readdirSync(abs)) if (/\.html?$/i.test(f)) m.set(rel(root, path.join(abs, f)), readFileSync(path.join(abs, f), 'utf8')); }
  return m;
}

function ladeFeldliste(root, cfg) {
  const liste = (cfg.felder || []).map((name) => ({ name, datei: 'code-wache.json', line: 0 }));
  for (const d of cfg.felderQuellen || []) { const abs = path.join(root, d); if (!existsSync(abs)) continue;
    for (const x of feldListe(readFileSync(abs, 'utf8'))) liste.push({ ...x, datei: d }); }
  return liste;
}

function hash(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

// ─── Ausnahmen, Baseline ─────────────────────────────────────────────────────────────────────────────────────────
function ladeAusnahmen(root) {
  const f = path.join(root, 'code-wache.allow.txt'); if (!existsSync(f)) return [];
  return readFileSync(f, 'utf8').split(/\r?\n/).map((z, i) => ({ z, i: i + 1 })).filter(({ z }) => z.trim() && !z.trim().startsWith('#')).map(({ z, i }) => {
    const [teil, grund] = z.split(/\s{2,}#\s*/); const [regel, datei, aus] = teil.split('|').map((s) => (s || '').trim());
    return { regel, datei, aus, grund: (grund || '').trim(), zeile: i, treffer: 0 };
  });
}
const erlaubt = (fund, ausn) => ausn.find((a) => (a.regel === fund.regel || a.regel === '*') && (a.datei === fund.datei || a.datei === '*' || fund.key.includes(a.datei))
  && (a.aus === '*' || fund.text.includes(a.aus) || fund.key.includes(a.aus)));

// ─── Selbstprobe (PRÜFSTAND §S1: eine Regel, die nie feuert, prüft nichts) ──────────────────────────────────────
const PROBE_SCHLECHT = {
  Z1: "const s = new Intl.DateTimeFormat('de', { hour: '2-digit' }).format(d);",
  Z2: 'const h = start.getHours();',
  Z3: 'const heute = new Date().toISOString().slice(0, 10);',
  Z4: 'const t = new Date(`${datum}T${zeit}`);',
  Z5: "const tz = profil.timezone || 'Europe/Berlin';",
  Z6: 'const off = new Date().getTimezoneOffset();',
  Z7: "const id = datum.replace(/-/g, '_');",
  R1: "const rolle = localRole || 'teacher';",
  R2: "const r = localStorage.getItem('role');",
  R3: "const col = role === 'teacher' ? 'teachers' : 'students';",
  G1: "const snap = await getDocs(query(col, orderBy('t', 'desc'), limit(100)));",
};
const PROBE_GUT = [
  "const s = new Intl.DateTimeFormat('de', { hour: '2-digit', timeZone: tz }).format(d);",
  'const h = start.getUTCHours();', "const n = (1234.5).toLocaleString('de');",
  'const t = new Date(`${datum}T${zeit}Z`);', 'const t2 = new Date(Date.UTC(j, m, d));',
  "const s = await getDocs(query(c, limit(N))); const more = s.size >= N;", "const e = await getDocs(query(c, limit(1)));",
  "const s = await getDocs(query(c, startAfter(last), limit(20)));", "const s = await q.limit(M + 1).get(); const more = s.size > M;",
  "for (;;) { const s = await q.limit(450).get(); del(s); if (s.size < 450) break; }", "class Q { limit(n) { this.n = n; return this; } }",
  "// const tz = 'Europe/Berlin';", "const s2 = 'kein Europe/Berlin hier' ;".replace("'kein Europe/Berlin hier'", "'x'"),
];
function selbstprobe() {
  const cfg = { ...VORGABE, sammlungen: ['teachers', 'students'] }; const regeln = musterRegeln(cfg); let fehler = 0;
  for (const [id, src] of Object.entries(PROBE_SCHLECHT)) {
    const { code } = lex(src); const f = musterFunde('probe.js', code, src.split('\n'), regeln).filter((x) => x.regel === id);
    if (!f.length) { fehler++; console.log(`  ROT Selbstprobe: ${id} feuert nicht an: ${src}`); }
  }
  for (const src of PROBE_GUT) { const { code } = lex(src); const f = musterFunde('probe.js', code, src.split('\n'), regeln); if (f.length) { fehler++; console.log(`  ROT Selbstprobe: falscher Fund ${f[0].regel} an: ${src}`); } }
  const selbst = lex('window.zeigeFehler = function zeigeFehler(m) { const a = m + 1; const b = a * 2; const c = b - 3; return [a, b, c, m.x(a), m.y(b)]; }').tokens;
  if (funktionen(selbst).length !== 1) { fehler++; console.log('  ROT Selbstprobe: x = function x() zählt doppelt'); }
  const dup = 'export function fmtZone(a){ const x = a + 1; if (x > 2) { return x * 3 + a.foo(1, 2); } return a.bar(x, x, x) + 7; }\n';
  const idx = new Map([['a.js', { tokens: lex(dup).tokens }], ['b.js', { tokens: lex(dup.replace('fmtZone', 'fmtZone').replace(/\bx\b/g, 'y')).tokens }]]);
  for (const v of idx.values()) v.fns = funktionen(v.tokens);
  const d = doppelFunde(idx, { ...VORGABE, d2MinToken: 10, fenster: 20 }, () => true);
  for (const id of ['D1', 'D2']) if (!d.some((x) => x.regel === id)) { fehler++; console.log(`  ROT Selbstprobe: ${id} feuert nicht`); }
  const lange = Array.from({ length: 12 }, (_, i) => `v${i} = q.call(v${i}, 'a', ${i});`).join(' ');
  const idx3 = new Map([['a.js', { tokens: lex(`foo(); ${lange}`).tokens }], ['b.js', { tokens: lex(`bar(); bar(); ${lange}`).tokens }]]);
  for (const v of idx3.values()) v.fns = funktionen(v.tokens);
  const d3 = doppelFunde(idx3, { ...VORGABE, fenster: 40 }, () => true).filter((x) => x.regel === 'D3');
  if (!d3.length) { fehler++; console.log('  ROT Selbstprobe: D3 feuert nicht'); }
  // Schlüssel stabil: ein neuer Name in einer anderen Datei darf den Baseline-Schlüssel nicht ändern
  const idx4 = new Map([['0.js', { tokens: lex('z.ganzNeuerName(1); w.nochEinName;').tokens }], ...idx3]);
  for (const v of idx4.values()) v.fns = funktionen(v.tokens);
  const d4 = doppelFunde(idx4, { ...VORGABE, fenster: 40 }, () => true).filter((x) => x.regel === 'D3');
  if (d3.length && d3.map((x) => x.key).join() !== d4.map((x) => x.key).join()) { fehler++; console.log('  ROT Selbstprobe: D3-Schlüssel ändert sich durch fremde Datei'); }
  // D4: Rollen-Paar, HTML-Skript gegen Datei (Beleg Wallet-Paar 10.12.) — gleich = Fund, verschieden = still
  const seite = `<html><body><p>x</p><script type="module">${lange} ende();</script></body></html>`;
  const p4 = (andere) => { const m = new Map([['student-w.html', { tokens: lex(htmlSkripte(seite)).tokens }], ['teacher-w.html', { tokens: lex(htmlSkripte(andere)).tokens }]]);
    for (const v of m.values()) v.fns = funktionen(v.tokens); return doppelFunde(m, { ...VORGABE, paarMinToken: 20, fenster: 400 }, () => true).filter((x) => x.regel === 'D4'); };
  if (!p4(seite.replace(/v(\d+)/g, 'w$1')).length) { fehler++; console.log('  ROT Selbstprobe: D4 feuert nicht'); }
  if (p4('<script>' + Array.from({ length: 30 }, (_, i) => `if (a${i}) { b.c${i}(); }`).join(' ') + '</script>').length) { fehler++; console.log('  ROT Selbstprobe: D4 falscher Fund'); }
  // V: Vertrag zwischen Sender und Empfänger (Beleg myLangSite 10.12.: blockedUid gesendet, blockedUserId gelesen)
  const vIdx = (dateien) => new Map(Object.entries(dateien).map(([d, src]) => [d, { vertrag: vertragsTeile(lex(src).tokens) }]));
  const vSchlecht = vIdx({ 's.js': "window.dispatchEvent(new CustomEvent('userBlocked', { detail: { blockedUid: u } }));",
    'r.js': "window.addEventListener('userBlocked', (e) => { if (e.detail?.blockedUserId === id) x(); });\nwindow.addEventListener('nieGesendet', () => y());" });
  const vf = vertragFunde(vSchlecht, () => true);
  for (const id of ['V1', 'V2']) if (!vf.some((x) => x.regel === id)) { fehler++; console.log(`  ROT Selbstprobe: ${id} feuert nicht`); }
  const vGut = vIdx({ 's.js': "window.dispatchEvent(new CustomEvent('userBlocked', { detail: { blockedUid: u } }));\nconst N = { A: 'aus:tabelle' };",
    't.js': "const det = { a: 1 }; document.dispatchEvent(new CustomEvent('userBlocked', { detail: det }));",
    'r.js': "window.addEventListener('userBlocked', (e) => { const { blockedUid } = e.detail; const d = e.detail; d.blockedUid; });\nwindow.addEventListener('aus:tabelle', f);\napi.addEventListener('fremdesEreignis', g);\nwindow.addEventListener('resize', h);" });
  const vg = vertragFunde(vGut, () => true);
  if (vg.length) { fehler++; console.log(`  ROT Selbstprobe: falscher Fund ${vg[0].regel}: ${vg[0].text}`); }
  // F: Feldnamen gegen Feldliste (Beleg myLangSite 10.12.: Wallet-Filter las first_name, Profile haben firstname)
  const fListe = feldListe("export const F = ['firstname', 'lastname', 'photo_url', 'uid', 'timezone'];").map((x) => ({ ...x, datei: 'liste.js' }));
  const fIdx = (src) => new Map([['a.js', { tokens: lex(src).tokens }]]);
  const fs1 = felderFunde(fIdx("const n = `${d.first_name} ${d['lastName']}`; save({ photoUrl: u });"), fListe, () => true);
  if (fs1.filter((x) => x.regel === 'F1').length !== 3) { fehler++; console.log(`  ROT Selbstprobe: F1 feuert nicht dreimal (${fs1.length})`); }
  const fs2 = felderFunde(fIdx("const n = d.firstname + d?.lastname; save({ photo_url: u, first: 1 }); x.UID; y.name; el.dataset.photoUrl; o._firstName; fmt({ timeZone: tz });"), fListe, () => true);
  if (fs2.length) { fehler++; console.log(`  ROT Selbstprobe: falscher Fund ${fs2[0].regel}: ${fs2[0].text}`); }
  if (!felderFunde(new Map(), [...fListe, { name: 'photoUrl', datei: 'b.js', line: 1 }], () => true).some((x) => x.regel === 'F2')) { fehler++; console.log('  ROT Selbstprobe: F2 feuert nicht'); }
  // B1/B2: Beleg German 16.12. (admin.html lud css/index.css; @font-face „Figtree“ der Navbar galt in Übungs-CSS)
  const bSchlecht = new Map([['index.html', '<link rel="stylesheet" href="css/index.css">'], ['admin.html', '<link rel="stylesheet" href="css/index.css?v=2">'],
    ['uebung.html', '<link rel="stylesheet" href="css/nav.css"><link rel="stylesheet" href="css/uebung.css">'],
    ['css/nav.css', "@font-face { font-family: 'Figtree'; src: url(f.woff2); } .nav { font-family: 'Figtree', sans-serif; }"],
    ['css/uebung.css', ".blatt { font: 600 14px/1.2 'Figtree', Arial, sans-serif; animation: blink 1s; }"], ['css/index.css', '.hero { color: red; }']]);
  const bf = besitzFunde(bSchlecht, VORGABE, () => true);
  for (const id of ['B1', 'B2']) if (!bf.some((x) => x.regel === id)) { fehler++; console.log(`  ROT Selbstprobe: ${id} feuert nicht`); }
  const bGut = new Map([['index.html', '<link rel="stylesheet" href="css/index.css"><script src="js/i18n.js"></script>'], ['admin.html', '<link rel="stylesheet" href="css/admin.css"><link rel="stylesheet" href="https://x.org/index.css">'],
    ['uebung.html', '<link rel="stylesheet" href="css/nav.css"><link rel="stylesheet" href="css/blatt.css">'], ['start.html', '<link rel="stylesheet" href="css/start.css"><link rel="stylesheet" href="css/blatt.css">'],
    ['css/nav.css', "@font-face { font-family: 'Pn Figtree'; src: url(f.woff2); } @keyframes pnFade { to { opacity: 1; } } .nav { font-family: 'Pn Figtree'; animation: pnFade 1s; }"],
    ['css/start.css', "@font-face { font-family: 'Figtree'; src: url(f.woff2); }"], ['css/blatt.css', ".blatt { font-family: 'Figtree', Arial; }"], ['css/index.css', ''], ['css/admin.css', '']]);
  const bg = besitzFunde(bGut, VORGABE, () => true).filter((x) => !(x.regel === 'B2' && x.text.includes('start.css')));
  if (bg.length) { fehler++; console.log(`  ROT Selbstprobe: falscher Fund ${bg[0].regel}: ${bg[0].text}`); }
  if (!besitzFunde(bGut, VORGABE, () => true).some((x) => x.regel === 'B2' && x.text.includes('start.css'))) { fehler++; console.log('  ROT Selbstprobe: B2 sieht start.css+uebung.css nicht'); }
  // L1: Beleg German 16.12. (loadSibling rief Wartende nur bei onload)
  const l1 = (src) => laderFunde('l.js', lex(src).code, src.split('\n'));
  if (!l1("var s = document.createElement('script'); s.src = u; s.onload = flush; document.head.appendChild(s);").length) { fehler++; console.log('  ROT Selbstprobe: L1 feuert nicht'); }
  if (!l1("img.addEventListener('load', fertig);").length) { fehler++; console.log('  ROT Selbstprobe: L1 feuert nicht (addEventListener)'); }
  const lg = l1("s.onload = flush; s.onerror = flush;\nr.onload = a; r.addEventListener('error', b);\nwindow.addEventListener('load', x); window.onload = y;\n// t.onload = z;");
  if (lg.length) { fehler++; console.log(`  ROT Selbstprobe: falscher Fund L1: ${lg[0].text}`); }
  return fehler;
}

// ─── Lauf ────────────────────────────────────────────────────────────────────────────────────────────────────────
export function pruefe(root, { nurDateien = null, nur = null } = {}) {
  const cfg = ladeKonfig(root);
  const dateien = dateienIn(root, cfg);
  const index = new Map(); const funde = [];
  const regeln = musterRegeln(cfg).filter((r) => !nur || nur.some((n) => r.id.startsWith(n)));
  const betroffen = (d) => !nurDateien || nurDateien.has(d);
  for (const d of dateien) {
    const src = readFileSync(path.join(root, d), 'utf8');
    const { code, tokens } = lex(src);
    index.set(d, { tokens, fns: funktionen(tokens), vertrag: vertragsTeile(tokens) });
    if (betroffen(d)) funde.push(...musterFunde(d, code, src.split('\n'), regeln));
    if (betroffen(d) && !cfg.aus.includes('L1') && (!nur || nur.some((n) => n.startsWith('L')))) funde.push(...laderFunde(d, code, src.split('\n')));
  }
  // HTML-Seiten: <script>-Blöcke zählen für D (Kopien zwischen Seiten) und V wie eigene Dateien
  for (const dir of cfg.vertragHtml || []) { const abs = path.join(root, dir); if (!existsSync(abs)) continue;
    for (const f of readdirSync(abs)) { if (!f.endsWith('.html')) continue; const d = rel(root, path.join(abs, f)); if (index.has(d)) continue;
      dateien.push(d); const tokens = lex(htmlSkripte(readFileSync(path.join(abs, f), 'utf8'))).tokens; index.set(d, { tokens, fns: funktionen(tokens), vertrag: vertragsTeile(tokens) }); } }
  if (!nur || nur.some((n) => n.startsWith('D'))) funde.push(...doppelFunde(index, cfg, betroffen).filter((f) => !nur || nur.some((n) => f.regel.startsWith(n))));
  if ((!nur || nur.some((n) => n.startsWith('V'))) && !cfg.aus.includes('V')) {
    const extra = (datei, src, nurSender) => { if (index.has(datei)) return; index.set(datei, { tokens: [], fns: [], nurSender, vertrag: vertragsTeile(lex(src).tokens) }); };
    for (const dir of cfg.vertragHtml || []) { const abs = path.join(root, dir); if (!existsSync(abs)) continue;
      for (const f of readdirSync(abs)) if (f.endsWith('.html')) extra(rel(root, path.join(abs, f)), htmlSkripte(readFileSync(path.join(abs, f), 'utf8')), false); }
    for (const dir of cfg.vertragSender || []) { const abs = path.join(root, dir); if (!existsSync(abs)) continue;
      for (const d of dateienIn(root, { ...cfg, quellen: [dir] })) extra(d, readFileSync(path.join(root, d), 'utf8'), true); }
  }
  if ((!nur || nur.some((n) => n.startsWith('V'))) && !cfg.aus.includes('V')) funde.push(...vertragFunde(index, betroffen).filter((f) => !cfg.aus.includes(f.regel) && (!nur || nur.some((n) => f.regel.startsWith(n)))));
  if ((!nur || nur.some((n) => n.startsWith('F'))) && !cfg.aus.includes('F')) {
    const fi = new Map([...index].filter(([, v]) => !v.nurSender));
    funde.push(...felderFunde(fi, ladeFeldliste(root, cfg), betroffen, [...FELDER_FREMD, ...(cfg.felderFremd || [])]).filter((f) => !cfg.aus.includes(f.regel) && (!nur || nur.some((n) => f.regel.startsWith(n)))));
  }
  if (!nur || nur.some((n) => n.startsWith('B'))) funde.push(...besitzFunde(besitzDateien(root, cfg), cfg, betroffen).filter((f) => !cfg.aus.includes(f.regel) && (!nur || nur.some((n) => f.regel.startsWith(n)))));
  return { cfg, dateien, funde };
}

function bewerte(root, funde, { alt }) {
  const ausn = ladeAusnahmen(root);
  const bf = path.join(root, 'code-wache.baseline.json');
  const base = existsSync(bf) ? JSON.parse(readFileSync(bf, 'utf8')).funde || {} : {};
  const zaehler = {}; const neu = []; const altListe = []; const erlaubtListe = [];
  for (const f of funde) {
    const a = erlaubt(f, ausn); if (a) { a.treffer++; erlaubtListe.push(f); continue; }
    zaehler[f.key] = (zaehler[f.key] || 0) + 1;
    (zaehler[f.key] <= (base[f.key] || 0) ? altListe : neu).push(f);
  }
  return { ausn, neu, altListe, erlaubtListe, base, bf, alt };
}

function main() {
  const args = process.argv.slice(2);
  const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const has = (n) => args.includes(n);
  if (has('--rot')) { const f = selbstprobe(); console.log(f ? `Selbstprobe ROT: ${f}` : 'Selbstprobe grün: jede Regel feuert, gute Beispiele schweigen.'); process.exit(f ? 1 : 0); }
  if (has('--hook')) return hook();
  const root = path.resolve(opt('--root') || process.cwd());
  const nur = opt('--nur') ? opt('--nur').split(',') : null;
  let nurDateien = null;
  if (has('--geaendert')) nurDateien = new Set(geaendert(root));
  if (opt('--dateien')) nurDateien = new Set(opt('--dateien').split(',').map((d) => d.replace(/\\/g, '/')));
  if (!has('--alle') && !nurDateien) { console.log('Umfang fehlt: --alle, --geaendert oder --dateien a,b'); process.exit(2); }
  const t0 = Date.now();
  const probe = selbstprobe(); if (probe) { console.log('Abbruch: Selbstprobe rot.'); process.exit(1); }
  const { dateien, funde } = pruefe(root, { nurDateien, nur });
  const ev = bewerte(root, funde, { alt: has('--alt') });
  if (has('--baseline-schreiben')) {
    if (nurDateien || nur) { console.log('--baseline-schreiben nur zusammen mit --alle und ohne --nur.'); process.exit(2); }
    const out = {}; for (const f of [...ev.neu, ...ev.altListe]) out[f.key] = (out[f.key] || 0) + 1;
    const vorher = Object.values(ev.base).reduce((a, b) => a + b, 0); const jetzt = Object.values(out).reduce((a, b) => a + b, 0);
    writeFileSync(ev.bf, JSON.stringify({ hinweis: 'Altbestand der code-wache (WEB §35). Nur kleiner werden lassen.', stand: new Date().toISOString().slice(0, 10), funde: out }, null, 1) + '\n');
    console.log(`Baseline geschrieben: ${jetzt} Funde (vorher ${vorher}). ${jetzt > vorher && vorher ? 'ACHTUNG: größer geworden — neue Funde gehören behoben oder mit Grund in die Ausnahmen.' : ''}`);
    return;
  }
  const leer = ev.ausn.filter((a) => !a.treffer && !nur && !nurDateien);
  const ohneGrund = ev.ausn.filter((a) => !a.grund);
  if (has('--json')) { console.log(JSON.stringify({ neu: ev.neu, alt: ev.altListe.length, erlaubt: ev.erlaubtListe.length, leereAusnahmen: leer, ohneGrund }, null, 1)); }
  else {
    const zeig = (liste, titel) => { if (!liste.length) return; console.log(`\n${titel} (${liste.length})`); const g = {}; for (const f of liste) (g[f.regel] ||= []).push(f);
      for (const r of Object.keys(g).sort()) { console.log(`  ${r} — ${g[r][0].was}`); for (const f of g[r]) console.log(`    ${f.datei}:${f.zeile}  ${f.text}`); } };
    zeig(ev.neu, 'NEUE FUNDE — beheben oder mit Grund in code-wache.allow.txt');
    if (has('--alt')) zeig(ev.altListe, 'ALTBESTAND (Baseline)');
    for (const a of leer) console.log(`  A9 Ausnahme ohne Treffer: code-wache.allow.txt:${a.zeile}  ${a.regel} | ${a.datei} | ${a.aus}`);
    for (const a of ohneGrund) console.log(`  A8 Ausnahme ohne Grund: code-wache.allow.txt:${a.zeile}`);
    console.log(`\ncode-wache: ${dateien.length} Dateien, ${nurDateien ? nurDateien.size + ' geprüft' : 'alle geprüft'}, neu ${ev.neu.length}, Altbestand ${ev.altListe.length}, erlaubt ${ev.erlaubtListe.length} (${Date.now() - t0} ms).`);
    console.log('Grenzen: Muster ohne Datenfluss; Z1 nur „timeZone im Aufruf“; D = Klone mit umbenannten Namen; R4 Werte-Rolle = Namensregel §35.');
  }
  if (has('--streng') && (ev.neu.length || leer.length || ohneGrund.length)) process.exit(1);
}

function geaendert(root) {
  const git = (a) => { try { return execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/).filter(Boolean); } catch { return []; } };
  return [...new Set([...git(['diff', '--name-only', 'HEAD']), ...git(['ls-files', '-o', '--exclude-standard'])])].map((d) => d.replace(/\\/g, '/'));
}

/** Rolle: Claude-Code-Hook (PostToolUse auf Edit|Write|MultiEdit). Meldet neue Funde der geänderten Datei an Claude. */
function hook() {
  let inp = ''; try { inp = readFileSync(0, 'utf8'); } catch { return; }
  let fp; try { const j = JSON.parse(inp); fp = j.tool_input && (j.tool_input.file_path || j.tool_input.notebook_path); } catch { return; }
  if (!fp) return;
  let dir = path.dirname(path.resolve(fp)); let root = null;
  for (let k = 0; k < 12; k++) { if (existsSync(path.join(dir, 'code-wache.json'))) { root = dir; break; } const up = path.dirname(dir); if (up === dir) break; dir = up; }
  if (!root) return; // Projekt hat nicht zugestimmt
  const d = rel(root, path.resolve(fp)); const cfg = ladeKonfig(root);
  if (!imScope(root, cfg, d)) return;
  try {
    const { funde } = pruefe(root, { nurDateien: new Set([d]) });
    const ev = bewerte(root, funde, {});
    if (!ev.neu.length) return;
    const z = ev.neu.slice(0, 12).map((f) => `  ${f.regel} ${f.datei}:${f.zeile} — ${f.was}\n      ${f.text}`).join('\n');
    process.stderr.write(`code-wache (WEB §35): ${ev.neu.length} neue(r) Fund(e) in ${d}. Jetzt beheben (Quelle aus dem Baustein-Register benutzen) oder mit Grund in code-wache.allow.txt:\n${z}\n`);
    process.exit(2);
  } catch (e) { process.stderr.write(`code-wache: Fehler im Hook (${e.message}) — Prüfung übersprungen.\n`); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))) main();
