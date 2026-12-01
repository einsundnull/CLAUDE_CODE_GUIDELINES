// tz-check.mjs — Zeitzonen-Prüfung für jede App (WEB_GUIDELINES_UNIVERSAL §34 Regel 6). Wird eingebunden, nie kopiert.
// Rolle: prüft den EINEN Umrechnungs-Baustein eines Projekts gegen einen zweiten, unabhängigen Rechenweg
//   über 12 Zonen (krumme Versätze, Datumsgrenze, Südhalbkugel, 30-min-Sommerzeit), die Tage um alle Umstellungen
//   2026 (USA, Europa, Südhalbkugel) und 4 Gerätezonen. Dazu Anker von Hand.
// Vertrag des Moduls (ES-Modul, benannte Exporte):
//   wallToUtc('YYYY-MM-DD', 'HH:MM', tz) → { date: 'YYYY-MM-DD', time: 'HH:MM' }   (UTC)
//   msToWall(ms, tz)                      → { date: 'YYYY-MM-DD', time: 'HH:MM' }   (Wanduhr in tz)
//   Frühjahrs-Lücke (02:30 gibt es nicht): nach VORN um die Länge der Lücke (03:30). Doppelte Herbst-Stunde: die
//   FRÜHERE. Hat ein Projekt eine andere Regel, nennt es sie mit --luecke zurueck.
// Aufruf: node <Guidelines>/bin/tz-check.mjs --modul <pfad/zum/modul.js> [--luecke vor|zurueck]
//         node <Guidelines>/bin/tz-check.mjs --rot     (Gegenprobe: eingebautes falsches Modul MUSS rot sein)
// Exit 0 = grün. Tut NICHT: Projektdateien ändern, Netz benutzen.
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const args = process.argv.slice(2);
const pick = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ROT = args.includes('--rot');
const MODUL = pick('--modul');
const LUECKE = pick('--luecke') || 'vor';
const GERAETE = ['Europe/Berlin', 'America/New_York', 'Asia/Kathmandu', 'UTC'];
const ZONEN = ['Europe/Berlin', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo', 'Asia/Kolkata', 'Asia/Kathmandu',
    'Australia/Sydney', 'Australia/Lord_Howe', 'Pacific/Chatham', 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'UTC'];
// Umstellungen 2026: USA 08.03./01.11., Europa 29.03./25.10., Südhalbkugel 05.04./04.10. (Chatham, Sydney, Lord Howe)
const TAGE = ['2026-03-07', '2026-03-08', '2026-03-09', '2026-03-28', '2026-03-29', '2026-03-30', '2026-04-04', '2026-04-05',
    '2026-04-06', '2026-10-03', '2026-10-04', '2026-10-05', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-31',
    '2026-11-01', '2026-11-02', '2026-12-31', '2027-01-01'];

if (!ROT && !MODUL) { console.error('Aufruf: --modul <pfad> oder --rot'); process.exit(2); }

// ---------- Eltern: je Gerätezone ein Kind ----------
if (!process.env.TZC_CHILD) {
    let rot = 0;
    for (const tz of GERAETE) {
        const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...args], { env: { ...process.env, TZ: tz, TZC_CHILD: '1' }, encoding: 'utf8' });
        process.stdout.write(r.stdout); process.stderr.write(r.stderr);
        if (r.status !== 0) rot++;
    }
    if (ROT) {
        console.log(rot === GERAETE.length ? 'tz-check --rot: wie erwartet ROT in allen Gerätezonen (die Prüfung erkennt Fehler).'
            : `tz-check --rot: FEHLER — falsches Modul nur in ${rot}/${GERAETE.length} Gerätezonen rot. Die Prüfung ist zu schwach.`);
        process.exit(rot === GERAETE.length ? 0 : 1);
    }
    console.log(rot ? `tz-check: ROT in ${rot} Gerätezone(n)` : `tz-check: alles grün (${GERAETE.length} Gerätezonen)`);
    process.exit(rot ? 1 : 0);
}

// ---------- zweiter Rechenweg (unabhängig vom Projekt) ----------
const fmt = new Map();
function refWall(ms, tz) {
    if (!fmt.has(tz)) fmt.set(tz, new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
    const p = Object.fromEntries(fmt.get(tz).formatToParts(ms).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
/** Versatz der Zone zum Zeitpunkt ms (aus der Wanduhr, auf die Minute). */
function refOff(ms, tz) {
    const m = Math.floor(ms / 60000) * 60000, w = refWall(m, tz);
    return Date.parse(`${w.date}T${w.time}:00Z`) - m;
}
function refWallToUtcMs(date, time, tz) {
    const probe = Date.parse(`${date}T${time}:00Z`);
    // Kandidaten: alle Versätze, die die Zone in ±36 h um diese Wanduhr hat (mehr als eine Umstellung je Tag gibt es nicht)
    const offs = [...new Set([-36, -12, 0, 12, 36].map((h) => refOff(probe + h * 3600000, tz)))];
    const hits = offs.map((o) => probe - o).filter((ms) => { const w = refWall(ms, tz); return w.date === date && w.time === time; });
    if (hits.length) return Math.min(...hits);                        // doppelte Stunde: die frühere
    // Lücke: Versatz VOR der Lücke → Wanduhr landet um die Lückenlänge später („vor“), sonst früher („zurueck“)
    const before = refOff(probe - 36 * 3600000, tz), after = refOff(probe + 36 * 3600000, tz);
    return LUECKE === 'vor' ? probe - before : probe - after;
}
const iso = (ms) => ({ date: new Date(ms).toISOString().slice(0, 10), time: new Date(ms).toISOString().slice(11, 16) });

// ---------- Modul laden ----------
let M;
if (ROT) {
    // absichtlich falsch: ganze Stunden vom HEUTIGEN Versatz (typischer Fehler: Kolkata 5 statt 5,5; Sommerzeit vergessen)
    const offNow = (tz) => Math.round((Date.parse(`${refWall(Date.now(), tz).date}T${refWall(Date.now(), tz).time}:00Z`) - Date.now()) / 3600000) * 3600000;
    M = {
        wallToUtc: (d, t, tz) => iso(Date.parse(`${d}T${t}:00Z`) - offNow(tz)),
        msToWall: (ms, tz) => iso(ms + offNow(tz))
    };
} else {
    M = await import(pathToFileURL(path.resolve(MODUL)).href);
    for (const f of ['wallToUtc', 'msToWall']) if (typeof M[f] !== 'function') { console.error(`Modul exportiert ${f} nicht.`); process.exit(2); }
}

let ok = 0, bad = 0;
const shown = [];
function eq(name, got, want) {
    const g = got && `${got.date} ${got.time}`, w = `${want.date} ${want.time}`;
    if (g === w) { ok++; return; }
    bad++;
    if (shown.length < 6) shown.push(`  FEHLER [Gerät ${process.env.TZ}] ${name}: ${g} statt ${w}`);
}

// Anker von Hand (unabhängig von beiden Rechenwegen)
const ANKER = [
    ['Kathmandu +5:45', 'wallToUtc', ['2026-06-01', '09:00', 'Asia/Kathmandu'], { date: '2026-06-01', time: '03:15' }],
    ['Kolkata +5:30', 'wallToUtc', ['2026-01-15', '00:10', 'Asia/Kolkata'], { date: '2026-01-14', time: '18:40' }],
    ['Kiritimati +14 Datumsgrenze', 'wallToUtc', ['2026-01-01', '08:00', 'Pacific/Kiritimati'], { date: '2025-12-31', time: '18:00' }],
    ['Pago Pago −11', 'msToWall', [Date.UTC(2026, 0, 1, 5, 0), 'Pacific/Pago_Pago'], { date: '2025-12-31', time: '18:00' }],
    ['Berlin Sommer', 'msToWall', [Date.UTC(2026, 6, 1, 7, 0), 'Europe/Berlin'], { date: '2026-07-01', time: '09:00' }],
    ['Berlin Herbst doppelt → frühere', 'wallToUtc', ['2026-10-25', '02:30', 'Europe/Berlin'], { date: '2026-10-25', time: '00:30' }],
    ['Lord Howe Sommer +11', 'msToWall', [Date.UTC(2026, 0, 10, 0, 0), 'Australia/Lord_Howe'], { date: '2026-01-10', time: '11:00' }],
    ['Lord Howe Winter +10:30', 'msToWall', [Date.UTC(2026, 6, 10, 0, 0), 'Australia/Lord_Howe'], { date: '2026-07-10', time: '10:30' }]
];
if (LUECKE === 'vor') ANKER.push(['Berlin Frühjahr 02:30 → 03:30 (vor)', 'wallToUtc', ['2026-03-29', '02:30', 'Europe/Berlin'], { date: '2026-03-29', time: '01:30' }]);
for (const [name, f, a, want] of ANKER) eq(`Anker ${name}`, M[f](...a), want);

// Matrix: jede Viertelstunde an jedem Prüftag in jeder Zone, beide Richtungen
for (const tz of ZONEN) {
    for (const d of TAGE) {
        for (let m = 0; m < 1440; m += 15) {
            const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
            eq(`wallToUtc ${tz} ${d} ${time}`, M.wallToUtc(d, time, tz), iso(refWallToUtcMs(d, time, tz)));
            const ms = Date.parse(`${d}T${time}:00Z`);
            eq(`msToWall ${tz} ${d} ${time}Z`, M.msToWall(ms, tz), refWall(ms, tz));
        }
    }
}
for (const s of shown) console.log(s);
console.log(`  [Gerät ${process.env.TZ}] ${ok} richtig, ${bad} falsch${ROT ? ' (Gegenprobe)' : ''}`);
process.exit(bad ? 1 : 0);
