// audit-profil.mjs — scannt ein Projekt und sagt, welche Audit-Module gelten; gibt den fertigen Audit-Prompt aus.
// Regeln: universal/AUDIT_UNIVERSAL.md (§U1–§U5). Katalog: universal/audit/. Tests: node bin/test-audit-profil.mjs
//
// Aufruf:  node bin/audit-profil.mjs [--root <Projekt>] [Ausgabe]
//   (ohne)            Profil: welche Module, warum (Fundstelle)
//   --prompt          fertiger Prompt mit allen passenden Modulen        --module A,B   nur diese Module
//   --kurz            im Prompt nur Namen und Prüfung je Fehlerquelle (kleiner)
//   --luecken         was laut Abdeckung des Projekts fehlt oder nur teilweise geprüft ist
//   --check           Katalog und audit-projekt.json prüfen (Form, Belege vorhanden); Exit 1 bei Fehlern
//   --neu             leere doc/audit/audit-projekt.json anlegen (überschreibt nie)
//   --json            Profil als JSON
//   --seite <datei>   Lern-Seite (HTML) aus dem allgemeinen Katalog; enthält nichts aus Projekten
// Tut NICHT: Code ändern, Netz benutzen, geheime Ordner und .env lesen (GEHEIM unten), Befunde suchen.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MODULE, WERKZEUGE, modul } from '../universal/audit/katalog.mjs';
import { seite } from '../universal/audit/seite.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const CODE = /\.(js|mjs|cjs|ts|tsx|jsx|vue|svelte|html|java|py|sql|rules|json|toml|yml|yaml|properties|prisma)$|(^|\/)Dockerfile$/;
// Nie öffnen: Schlüssel und geheime Ordner. Nie zählen: Fremdes, Erzeugtes, Doku, Tests, Entwürfe (sonst erkennt der Scanner Attrappen).
const GEHEIM = /(^|\/)(\.env[^/]*|key|keys|jaas|geheim|secrets?|Schluessel-privat)(\/|$)|serviceAccount|\.(pem|p12|key)$/i;
const AUSSEN = /(^|\/)(node_modules|\.git|dist|build|target|out|coverage|graphify-out|vendor|archiv|VERALTET[^/]*|_backup[^/]*|mockups?|docs?|test|tests|__tests__|e2e|scratchpad)(\/|$)|\.min\.js$|(^|\/)test-|\.test\.|\.spec\.|(^|\/)package-lock\.json$/;
// Für Inhalts-Muster: Daten sind kein Code; Hilfsskripte sagen nichts über die App (ein Test-Server macht noch kein Backend).
const DATEN_DATEI = /\.(json|toml|ya?ml|properties)$/;
const WERKZEUG = /(^|\/)(bin|tools|scripts)\//;
const MAX_BYTES = 600 * 1024;

/** Rolle: Dateiliste (Git, sonst Ordner durchlaufen), ohne Geheimes und Fremdes, relative Pfade mit „/“. */
export function projektDateien(root) {
    const git = spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
    let liste = git.status === 0 ? git.stdout.split(String.fromCharCode(0)).filter(Boolean) : [];
    if (!liste.length) {
        const lauf = (dir, rel) => { for (const d of readdirSync(dir, { withFileTypes: true })) {
            const r = rel ? rel + '/' + d.name : d.name;
            if (AUSSEN.test(r + (d.isDirectory() ? '/' : '')) || GEHEIM.test(r)) continue;
            if (d.isDirectory()) lauf(join(dir, d.name), r); else liste.push(r);
        } };
        lauf(root, '');
    }
    return liste.filter((f) => CODE.test(f) && !AUSSEN.test(f) && !GEHEIM.test(f));
}

/** Rolle: welche Module passen? lies(datei) → Text. Rein bis auf lies. @returns {{id, grund, treffer:string[]}[]} */
export function erkenne(dateien, lies, module = MODULE) {
    const offen = module.filter((m) => !m.immer).map((m) => ({ m, min: m.signale.mindestens || 1, treffer: new Set(),
        pfad: (m.signale.dateien || []).map((x) => new RegExp(x, 'i')), text: (m.signale.inhalt || []).map((x) => new RegExp(x)) }));
    for (const f of dateien) {
        let text = null;
        for (const o of offen) {
            if (o.pfad.some((r) => r.test(f))) { o.treffer.add(f); o.sicher = true; continue; }
            if (DATEN_DATEI.test(f) || (WERKZEUG.test(f) && !o.m.signale.werkzeugOrdner)) continue;
            if (!o.text.length || o.treffer.size >= Math.max(o.min, 4)) continue;
            text ??= lies(f);
            const r = o.text.find((x) => x.test(text));
            if (r) o.treffer.add(f);
        }
    }
    return [...module.filter((m) => m.immer).map((m) => ({ id: m.id, grund: 'gilt immer', treffer: [] })),
        ...offen.filter((o) => o.sicher || o.treffer.size >= o.min).map((o) => ({ id: o.m.id, grund: 'erkannt', treffer: [...o.treffer].slice(0, 3) }))];
}

/** Rolle: audit-projekt.json suchen (doc/audit, sonst src/main/doc/audit) und lesen. */
export function projektDatei(root) {
    const orte = ['doc/audit/audit-projekt.json', 'src/main/doc/audit/audit-projekt.json'];
    const pfad = orte.map((o) => join(root, o)).find(existsSync);
    return { pfad: pfad || null, vorgabe: join(root, existsSync(join(root, 'src/main/doc')) ? orte[1] : orte[0]), daten: pfad ? JSON.parse(readFileSync(pfad, 'utf8')) : {} };
}

/** Rolle: erkannte Module + Entscheidungen des Projekts → endgültige Auswahl mit Gründen. */
export function profil(root) {
    const p = projektDatei(root);
    const eigene = (p.daten.eigene || []).map((m) => modul({ immer: true, ...m }));
    const alle = [...MODULE, ...eigene];
    const dateien = projektDateien(root);
    const lies = (f) => { try { const a = join(root, f); return statSync(a).size > MAX_BYTES ? '' : readFileSync(a, 'utf8'); } catch { return ''; } };
    const gefunden = new Map(erkenne(dateien, lies, alle).map((x) => [x.id, x]));
    for (const [id, grund] of Object.entries(p.daten.an || {})) gefunden.set(id, { id, grund: 'vom Projekt eingeschaltet: ' + grund, treffer: [] });
    const aus = [];
    for (const [id, grund] of Object.entries(p.daten.aus || {})) { gefunden.delete(id); aus.push({ id, grund }); }
    const aktiv = alle.filter((m) => gefunden.has(m.id)).map((m) => ({ ...m, ...gefunden.get(m.id) }));
    const ruht = alle.filter((m) => !gefunden.has(m.id) && !aus.some((a) => a.id === m.id)).map((m) => m.id);
    const sprachen = new Set(['alle']);
    if (dateien.some((f) => /\.(js|mjs|cjs|ts|tsx|jsx)$/.test(f))) sprachen.add('js');
    if (dateien.some((f) => /\.java$/.test(f))) sprachen.add('java');
    if (dateien.some((f) => /\.html$/.test(f))) sprachen.add('web');
    if (gefunden.has('FIREBASE')) sprachen.add('firebase');
    return { name: p.daten.name || basename(resolve(root)), dateien: dateien.length, aktiv, aus, ruht, sprachen: [...sprachen], projekt: p };
}

const STAND = ['gut', 'teilweise', 'fehlt', 'entfaellt'];
/** Rolle: Abdeckung je Fehlerquelle der aktiven Module; ohne Angabe = „fehlt“. */
export function abdeckung(pr) {
    const a = pr.projekt.daten.abdeckung || {};
    return pr.aktiv.flatMap((m) => m.eintraege.map((e) => ({ ...e, modul: m.id, stand: 'fehlt', womit: [], luecke: 'keine Angabe', ...(a[e.id] || {}) })));
}

/** Rolle: audit-projekt.json prüfen. @returns {string[]} Fehler */
export function pruefeProjekt(root, pr) {
    const f = [];
    const d = pr.projekt.daten;
    const alle = new Set([...MODULE, ...(d.eigene || [])].map((m) => m.id));
    const ids = new Set([...MODULE, ...(d.eigene || []).map(modul1)].flatMap((m) => m.eintraege.map((e) => e.id)));
    for (const k of ['an', 'aus']) for (const [id, grund] of Object.entries(d[k] || {})) {
        if (!alle.has(id)) f.push(`${k}: Modul ${id} gibt es nicht`);
        if (typeof grund !== 'string' || grund.length < 5) f.push(`${k}.${id}: Grund fehlt`);
    }
    for (const [id, a] of Object.entries(d.abdeckung || {})) {
        if (!ids.has(id)) { f.push(`abdeckung: ${id} steht nicht im Katalog`); continue; }
        if (!STAND.includes(a.stand)) f.push(`${id}: stand „${a.stand}“ unbekannt (${STAND.join(', ')})`);
        if (['gut', 'teilweise'].includes(a.stand) && !(a.womit || []).length) f.push(`${id}: „${a.stand}“ ohne Beleg`);
        if (a.stand !== 'gut' && !a.luecke) f.push(`${id}: „${a.stand}“ braucht luecke (was fehlt bzw. warum entfällt es)`);
        for (const w of a.womit || []) if (!belegDa(root, w)) f.push(`${id}: Beleg ${w} gibt es nicht`);
    }
    return f;
}
const modul1 = (m) => modul({ immer: true, ...m });
/** Beleg = Datei im Projekt; * am Ende des Namens erlaubt (bin/test-race-*). */
function belegDa(root, w) {
    if (!w.includes('*')) return existsSync(join(root, w));
    const dir = join(root, dirname(w));
    const re = new RegExp('^' + basename(w).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
    return existsSync(dir) && readdirSync(dir).some((x) => re.test(x));
}

/** Rolle: Prompt-Vorlage aus AUDIT_UNIVERSAL.md füllen. */
export function prompt(pr, { nur = null, kurz = false } = {}) {
    const md = readFileSync(join(REPO, 'universal', 'AUDIT_UNIVERSAL.md'), 'utf8').replace(/\r\n/g, '\n');
    const vorlage = md.slice(md.indexOf('<!-- PROMPT-ANFANG -->') + 22, md.indexOf('<!-- PROMPT-ENDE -->')).trim();
    const d = pr.projekt.daten;
    const mods = pr.aktiv.filter((m) => !nur || nur.includes(m.id));
    const ab = new Map(abdeckung(pr).map((x) => [x.id, x]));
    const bekannt = !!d.abdeckung;
    const profilText = [`## Profil (${pr.dateien} Dateien gelesen)`, '',
        ...mods.map((m) => `- **${m.id}** ${m.name}: ${m.grund}${m.treffer.length ? ` (${m.treffer.join(', ')})` : ''}`),
        ...pr.aus.map((a) => `- ~~${a.id}~~ vom Projekt ausgeschaltet: ${a.grund}`),
        nur ? '- Auf Wunsch nur diese Module.' : `- Nicht erkannt: ${pr.ruht.join(', ') || 'keins'}`,
        ...(d.kontext || []).length ? ['', 'Was man über dieses Projekt wissen muss:', ...d.kontext.map((k) => '- ' + k)] : []].join('\n');
    const modText = mods.map((m) => [`### ${m.id}: ${m.name} (${m.en})`, m.kern, '', ...m.eintraege.map((e) => {
        const a = ab.get(e.id);
        const stand = bekannt ? ` · bisher: ${a.stand}${a.stand === 'gut' ? '' : ` (${a.luecke})`}` : '';
        return kurz ? `- **${e.id} ${e.name}** (${e.en}, ${e.schwere}): ${e.pruefen}${stand}`
            : `- **${e.id} ${e.name}** (${e.en}, ${e.schwere}): ${e.was} Erkennen: ${e.erkennen} Prüfen: ${e.pruefen}${stand}`;
    })].join('\n')).join('\n\n');
    const eigene = (d.werkzeuge || []).filter((w) => !nur || (w.module || []).some((x) => nur.includes(x)) || !w.module);
    const passend = WERKZEUGE.filter((w) => pr.sprachen.includes(w.fuer) && w.module.some((x) => mods.some((m) => m.id === x)));
    const wzText = [...(eigene.length ? ['', 'In diesem Projekt eingerichtet:', ...eigene.map((w) => `- \`${w.befehl}\`: ${w.was}`)] : ['', 'Keine Werkzeuge hinterlegt. Such zuerst, was im Projekt schon da ist.']),
        '', 'Allgemein passend (nur einrichten, wenn der User zustimmt):', ...passend.map((w) => `- ${w.name}: findet ${w.findet}. Findet nicht: ${w.findetNicht}.`)].join('\n');
    const werte = { PROJEKT: pr.name, PROFIL: profilText, MODULE: modText, WERKZEUGE: wzText };
    return vorlage.replace(/\{\{(\w+)\}\}/g, (_, k) => werte[k] ?? '');
}

const VORLAGE = (name) => ({
    _hinweis: 'Projekt-Teil des Audits. Form und Regeln: CLAUDE_CODE_GUIDELINES/universal/AUDIT_UNIVERSAL.md. Prüfen: node bin/audit-profil.mjs --root <Projekt> --check (im Guidelines-Repo)',
    name, kontext: [], an: {}, aus: {}, werkzeuge: [], eigene: [], abdeckung: {},
});

function main(argv) {
    const wert = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
    const bekannt = ['--root', '--prompt', '--module', '--kurz', '--luecken', '--check', '--neu', '--json', '--seite'];
    const fremd = argv.filter((a) => a.startsWith('--') && !bekannt.includes(a));
    if (fremd.length) { console.error('Unbekannt: ' + fremd.join(' ') + ' — möglich: ' + bekannt.join(' ')); return 2; }
    if (argv.includes('--seite')) { writeFileSync(wert('--seite'), seite(MODULE, WERKZEUGE)); console.log('Lern-Seite geschrieben: ' + wert('--seite')); return 0; }
    const root = resolve(wert('--root') || process.cwd());
    if (!existsSync(root)) { console.error('Ordner fehlt: ' + root); return 2; }
    if (argv.includes('--neu')) {
        const p = projektDatei(root);
        if (p.pfad) { console.error('Gibt es schon: ' + p.pfad); return 1; }
        mkdirSync(dirname(p.vorgabe), { recursive: true });
        writeFileSync(p.vorgabe, JSON.stringify(VORLAGE(basename(root)), null, 2) + '\n');
        console.log('Angelegt: ' + p.vorgabe); return 0;
    }
    const pr = profil(root);
    const nur = wert('--module') ? wert('--module').split(',').map((x) => x.trim().toUpperCase()) : null;
    const falsch = (nur || []).filter((id) => !pr.aktiv.some((m) => m.id === id));
    if (falsch.length) { console.error(`Nicht im Profil: ${falsch.join(', ')}. Aktiv: ${pr.aktiv.map((m) => m.id).join(', ')}. Einschalten: audit-projekt.json „an“.`); return 2; }
    if (argv.includes('--check')) {
        const f = pruefeProjekt(root, pr);
        f.forEach((x) => console.log('FEHLER ' + x));
        console.log(f.length ? `${f.length} Fehler.` : `Katalog ok (${MODULE.length} Module). ${pr.projekt.pfad ? 'audit-projekt.json ok.' : 'Keine audit-projekt.json (--neu legt sie an).'}`);
        return f.length ? 1 : 0;
    }
    if (argv.includes('--json')) { console.log(JSON.stringify({ name: pr.name, aktiv: pr.aktiv.map(({ id, grund, treffer }) => ({ id, grund, treffer })), aus: pr.aus, ruht: pr.ruht, sprachen: pr.sprachen }, null, 1)); return 0; }
    if (argv.includes('--prompt')) { console.log(prompt(pr, { nur, kurz: argv.includes('--kurz') })); return 0; }
    if (argv.includes('--luecken')) {
        const a = abdeckung(pr).filter((x) => !nur || nur.includes(x.modul));
        const zahl = (s) => a.filter((x) => x.stand === s).length;
        console.log(`${pr.name}: ${a.length} Fehlerquellen — gut ${zahl('gut')}, teilweise ${zahl('teilweise')}, fehlt ${zahl('fehlt')}, entfällt ${zahl('entfaellt')}\n`);
        const rang = { HOCH: 0, MITTEL: 1, NIEDRIG: 2 };
        for (const x of a.filter((y) => ['fehlt', 'teilweise'].includes(y.stand)).sort((p, q) => rang[p.schwere] - rang[q.schwere] || (p.stand < q.stand ? -1 : 1))) console.log(`${x.schwere.padEnd(8)} ${x.stand.padEnd(10)} ${x.id.padEnd(16)} ${x.name}: ${x.luecke}`);
        return 0;
    }
    console.log(`${pr.name}: ${pr.dateien} Dateien gelesen, ${pr.aktiv.length} Module gelten\n`);
    for (const m of pr.aktiv) console.log(`  ${m.id.padEnd(14)} ${String(m.eintraege.length).padStart(2)} Fehlerquellen  ${m.name} — ${m.grund}${m.treffer.length ? ': ' + m.treffer.join(', ') : ''}`);
    for (const a of pr.aus) console.log(`  aus: ${a.id} — ${a.grund}`);
    console.log(`\nNicht erkannt: ${pr.ruht.join(', ') || 'keins'}\nPrompt: --prompt [--module A,B] [--kurz]   Lücken: --luecken   Projekt-Datei: ${pr.projekt.pfad || 'fehlt (--neu)'}`);
    return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
