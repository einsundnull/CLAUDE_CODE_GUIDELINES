// hook-eintragen.mjs — trägt die Hooks dieses Repos in die settings.json aller Claude-Konten ein:
//   SessionStart → bin/hooks/session-start.mjs (Warnung: Sitzung außerhalb eines Projekts, wenig Platz)
//   PostToolUse  → bin/code-wache.mjs --hook (nach Edit/Write: neue Zeit-, Doppel- und Rollenfehler sofort melden,
//                  WEB §35; schweigt in Projekten ohne code-wache.json). Seit 2026-12-01.
//   PostToolUse  → bin/zeichen-wache.mjs --hook (nach Edit/Write: Zeichen- und Syntaxfehler der Datei, WEB §36)
//   PreToolUse   → bin/zeichen-wache.mjs --hook-befehl (vor Bash/PowerShell: kaputte Zeichen im Befehl -> nicht
//                  ausführen, WEB §36). Beide seit 2026-12-06.
// Grund: Claude darf ~/.claude/settings.json nicht selbst ändern (Sicherheitsprüfer), der User startet dieses Skript.
// Aufruf:  node "C:/Users/pc/Documents/CLAUDE_CODE_GUIDELINES/bin/hook-eintragen.mjs"            -> Trockenlauf
//          node "C:/Users/pc/Documents/CLAUDE_CODE_GUIDELINES/bin/hook-eintragen.mjs" --schreiben -> eintragen
// Tut: je geänderter Datei eine Sicherung settings.json.vor-hook-<Datum> anlegen, dann nur fehlende Einträge ergänzen.
// Tut NICHT: andere Einstellungen ändern, einen schon vorhandenen Eintrag doppeln.
// Erster Parameter darf ein anderer Benutzerordner sein (nur für die Prüfung an einer Kopie).
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const write = process.argv.includes('--schreiben');
const home = process.argv.slice(2).find((a) => !a.startsWith('--')) || homedir();
const BIN = 'C:/Users/pc/Documents/CLAUDE_CODE_GUIDELINES/bin';
const EINTRAEGE = [
  { event: 'SessionStart', marke: 'session-start.mjs', eintrag: { hooks: [{ type: 'command', command: `node "${BIN}/hooks/session-start.mjs"` }] } },
  { event: 'PostToolUse', marke: 'code-wache.mjs', eintrag: { matcher: 'Edit|Write|MultiEdit', hooks: [{ type: 'command', command: `node "${BIN}/code-wache.mjs" --hook`, timeout: 30 }] } },
  // Seit 2026-12-06 (WEB §36): Zeichen- und Syntaxfehler sofort nach dem Schreiben melden, Befehle mit kaputten
  // Zeichen gar nicht erst ausführen. Gilt in JEDEM Ordner, braucht keine Zustimmung des Projekts.
  { event: 'PostToolUse', marke: 'zeichen-wache.mjs', eintrag: { matcher: 'Edit|Write|MultiEdit', hooks: [{ type: 'command', command: `node "${BIN}/zeichen-wache.mjs" --hook`, timeout: 30 }] } },
  { event: 'PreToolUse', marke: 'zeichen-wache.mjs', eintrag: { matcher: 'Bash|PowerShell', hooks: [{ type: 'command', command: `node "${BIN}/zeichen-wache.mjs" --hook-befehl`, timeout: 10 }] } },
];
const stamp = new Date().toISOString().slice(0, 10);

const dirs = readdirSync(home).filter((d) => /^\.claude(-konto\d+)?$/.test(d));
let changed = 0;
for (const d of dirs) {
  const file = join(home, d, 'settings.json');
  if (!existsSync(file)) { console.log(`fehlt     ${file}`); continue; }
  const raw = readFileSync(file, 'utf8');
  let cfg;
  try { cfg = JSON.parse(raw); } catch (e) { console.log(`FEHLER    ${file}: kein gültiges JSON, nichts geändert`); continue; }
  cfg.hooks = cfg.hooks || {};
  const neu = [];
  for (const e of EINTRAEGE) {
    const list = cfg.hooks[e.event] || [];
    if (JSON.stringify(list).includes(e.marke)) continue;
    cfg.hooks[e.event] = [...list, e.eintrag];
    neu.push(e.event);
  }
  if (!neu.length) { console.log(`schon da  ${file}`); continue; }
  changed++;
  if (!write) { console.log(`würde eintragen (${neu.join(', ')})  ${file}`); continue; }
  copyFileSync(file, `${file}.vor-hook-${stamp}`);
  writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n');
  console.log(`eingetragen (${neu.join(', ')})  ${file}  (Sicherung .vor-hook-${stamp})`);
}
console.log(write ? `Fertig: ${changed} Datei(en). Gilt ab der nächsten Sitzung.` : `Trockenlauf: ${changed} Datei(en) würden geändert. Eintragen mit --schreiben.`);
