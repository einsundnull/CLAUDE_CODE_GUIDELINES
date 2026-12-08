// test-audit-profil.mjs — prüft Katalog, Scanner und Prompt (AUDIT_UNIVERSAL.md). Aufruf: node bin/test-audit-profil.mjs — Exit 0 = grün.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { MODULE, WERKZEUGE, modul } from '../universal/audit/katalog.mjs';
import { erkenne, profil, prompt, abdeckung, pruefeProjekt } from './audit-profil.mjs';
import { seite } from '../universal/audit/seite.mjs';

let bad = 0;
const ok = (name, cond, info = '') => { if (!cond) bad++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (cond ? '' : ' → ' + info)); };
const namen = (dateien) => erkenne(Object.keys(dateien), (f) => dateien[f]).filter((x) => x.grund === 'erkannt').map((x) => x.id).sort().join(',');

// ── Scanner: je Projektart die richtigen Module, keine fremden ──
ok('S1 Java-Spiel', namen({ 'src/A.java': 'class GameLoop { double deltaTime; }', 'src/B.java': 'deltaTime', 'src/C.java': 'new GameLoop()' }) === 'JAVA,SPIEL');
ok('S2 Java-Werkzeug ohne Spiel', namen({ 'src/A.java': 'class A { void run() {} }' }) === 'JAVA');
ok('S3 einfache Seite', namen({ 'index.html': '<p>Hallo</p>' }) === 'WEBSEC,WEBUI,ZUGANG', namen({ 'index.html': '<p>Hallo</p>' }));
const fb = namen({ 'firebase.json': '{}', 'x.rules': '', 'index.html': '<script>onAuthStateChanged(a)</script>', 'functions/a.js': "const s = require('stripe'); exports.f = onCall(x)", 'functions/b.js': 'amount_cents' });
ok('S4 Firebase mit Anmeldung und Geld', ['FIREBASE', 'RECHTE', 'GELD', 'SERVER', 'AUSLIEFERN'].every((x) => fb.includes(x)), fb);
ok('S5 Wort in Sprachdatei oder Text ist kein Signal', namen({ 'a.json': '"SELECT name FROM liste"', 'b.js': 'const striped = 1; // select one from the list' }) === '');
ok('S6 Hilfsskript mit Test-Server ist kein Backend', namen({ 'bin/dev.mjs': 'createServer(() => {})' }) === '');
ok('S7 KI-Training liegt oft in tools/', namen({ 'tools/a.mjs': 'const fitness = 1', 'tools/b.mjs': 'fitness', 'tools/c.mjs': 'self-play' }) === 'KI');

// ── echter Ordner: Geheimes und Fremdes wird nicht gelesen; Projekt-Datei wirkt ──
const dir = mkdtempSync(join(tmpdir(), 'audit-profil-'));
const schreib = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); };
try {
    schreib('index.html', '<p>x</p>'); schreib('bin/test-a.mjs', '');
    schreib('node_modules/x/a.js', 'import java.sql.'); schreib('key/stripe.js', "require('stripe') PaymentIntent"); schreib('.env.js', "require('stripe')"); schreib('mockups/a.js', 'uploadBytes');
    ok('P1 node_modules, key, .env, mockups zählen nicht', profil(dir).aktiv.filter((m) => m.grund === 'erkannt').map((m) => m.id).join() === 'WEBUI,WEBSEC,ZUGANG', profil(dir).aktiv.map((m) => m.id).join());
    const p0 = profil(dir);
    ok('P2 ohne Projekt-Datei läuft es, Abdeckung überall „fehlt“', abdeckung(p0).every((x) => x.stand === 'fehlt') && prompt(p0).includes('Keine Werkzeuge hinterlegt'));
    const eigen = { id: 'KALENDER', name: 'Kalender', en: 'Calendar', kern: 'k', eintraege: [['KALENDER-01', 'n', 'e', 'HOCH', 'w', 'b', 'e', 'v', 'p']] };
    schreib('doc/audit/audit-projekt.json', JSON.stringify({ name: 'Probe', kontext: ['Kontext-Satz'], an: { ZEIT: 'Termine über Zonen' }, aus: { ZUGANG: 'internes Werkzeug' },
        werkzeuge: [{ befehl: 'npm test', was: 'alles' }], eigene: [eigen], abdeckung: { 'LOGIK-01': { stand: 'gut', womit: ['bin/test-*.mjs'] } } }));
    const p = profil(dir), t = prompt(p);
    ok('P3 an, aus und eigene Module wirken', p.aktiv.some((m) => m.id === 'ZEIT') && !p.aktiv.some((m) => m.id === 'ZUGANG') && p.aktiv.some((m) => m.id === 'KALENDER'));
    ok('P4 Prompt: Kontext, Werkzeug, eigener Eintrag, Grund fürs Abschalten; keine Platzhalter übrig', ['Kontext-Satz', 'npm test', 'KALENDER-01', 'internes Werkzeug', 'ZEIT-02'].every((x) => t.includes(x)) && !/\{\{|undefined/.test(t) && !t.includes('ZUGANG-01'));
    ok('P5 nur ein Modul', prompt(p, { nur: ['GLEICH'] }).includes('GLEICH-01') && !prompt(p, { nur: ['GLEICH'] }).includes('LOGIK-01 '));
    ok('P6 Prüfung: gültige Datei ohne Fehler', pruefeProjekt(dir, p).length === 0, pruefeProjekt(dir, p).join('; '));
    schreib('doc/audit/audit-projekt.json', JSON.stringify({ an: { GIBTSNICHT: 'weil es so ist' }, aus: { GELD: '' }, abdeckung: { 'LOGIK-99': { stand: 'gut' }, 'LOGIK-01': { stand: 'gut', womit: [] }, 'LOGIK-02': { stand: 'gut', womit: ['bin/fehlt.mjs'] }, 'LOGIK-03': { stand: 'fehlt' } } }));
    const f = pruefeProjekt(dir, profil(dir));
    ok('P7 Prüfung findet alle sechs Fehler', f.length === 6, f.join('; '));
} finally { rmSync(dir, { recursive: true, force: true }); }

// ── Katalog und Seite ──
const wirft = (fn) => { try { fn(); return false; } catch { return true; } };
ok('K1 unvollständige Zeile wird abgelehnt', wirft(() => modul({ id: 'X', immer: true, eintraege: [['X-01', 'n']] })));
ok('K2 Kennung muss zum Modul passen', wirft(() => modul({ id: 'X', immer: true, eintraege: [['Y-01', 'n', 'e', 'HOCH', 'w', 'b', 'e', 'v', 'p']] })));
const html = seite(MODULE, WERKZEUGE);
ok('K3 Lern-Seite enthält jede Fehlerquelle und jedes Werkzeug', MODULE.every((m) => m.eintraege.every((e) => html.includes(`id="${e.id}"`))) && WERKZEUGE.every((w) => html.includes(w.name)));
const projekte = /myLangSite|Tomaira|WingsOfFury|GameLoop2|easy-lang|C:\\Users/i;
ok('K4 öffentliche Seite nennt kein Projekt und keinen Pfad', !projekte.test(html), (html.match(projekte) || [])[0]);
ok('K5 Text wird nicht zu HTML', seite([modul({ id: 'X', name: '<b>', en: 'e', immer: true, kern: 'k', eintraege: [['X-01', '<img src=x>', 'e', 'HOCH', 'w', 'b', 'e', 'v', 'p']] })], []).includes('&lt;img src=x&gt;'));

console.log(bad ? `\n${bad} Fehler.` : '\ntest-audit-profil: alles richtig.');
process.exit(bad ? 1 : 0);
