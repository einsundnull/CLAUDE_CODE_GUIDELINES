// test-dienste.mjs — prüft die Bewertung von dienste.mjs mit erfundenen Prozesslisten (beendet nichts).
// Aufruf: node bin/test-dienste.mjs   Exit 0 = grün.
import { assess, findSessionOwner, fileName } from './dienste.mjs';

let fails = 0, n = 0;
const ok = (name, cond, detail = '') => { n++; if (!cond) { fails++; console.log(`FAIL ${name} ${detail}`); } };

const T = 1_000_000;
const P = (pid, ppid, name, start, cmd = '') => ({ pid, ppid, name, start, cmd });
const procs = [
  P(10, 1, 'powershell.exe', T),
  P(20, 10, 'claude.exe', T + 100),                       // lebende Sitzung
  P(30, 20, 'bash.exe', T + 200),
  P(40, 30, 'node.exe', T + 300, 'node bin/run-e2e.mjs'),
  P(50, 40, 'node.exe', T + 400, '"node" firebase.js emulators:start --config firebase.e2e.json'),
  P(51, 50, 'java.exe', T + 500, 'java -jar C:\\Users\\pc\\.cache\\firebase\\emulators\\cloud-firestore-emulator.jar'),
  P(52, 50, 'node.exe', T + 600, 'node functionsEmulatorRuntime'),
  P(60, 999, 'java.exe', T + 700, 'java -jar C:\\Users\\pc\\.cache\\firebase\\emulators\\cloud-firestore-emulator.jar'), // Eltern tot
  P(70, 30, 'python.exe', T + 800, 'python bin/csp-local-server.py 8123'),                  // Eltern lebt
  P(80, 30, 'emulator.exe', T + 900, 'C:\\Sdk\\emulator\\emulator.exe -avd x'),
  P(90, 998, 'emulator.exe', T + 950, 'C:\\Sdk\\emulator\\emulator.exe -avd y'),             // Android, Eltern tot
  P(100, 20, 'python.exe', T - 5000, 'python -m http.server 9000'),                           // Eltern JÜNGER = PID neu vergeben
];

// D1 Besitzer = erster claude.exe darüber
const own = findSessionOwner(new Map(procs.map((p) => [p.pid, p])), 40);
ok('D1 Besitzer ist claude 20', own && own.pid === 20, JSON.stringify(own));
ok('D1b ohne claude darüber: kein Besitzer', findSessionOwner(new Map(procs.map((p) => [p.pid, p])), 60) === null);

// D2 Einträge: lebt / verwaist / tot / wiederverwendete PID
const entries = [
  { kennung: 'a/lebt', pid: 50, pidStart: T + 400, besitzer: { pid: 20, start: T + 100, name: 'claude.exe' }, ports: [] },
  { kennung: 'a/verwaist', pid: 70, pidStart: T + 800, besitzer: { pid: 777, start: T, name: 'claude.exe' }, ports: [] },
  { kennung: 'a/tot', pid: 555, pidStart: T, besitzer: null, ports: [] },
  { kennung: 'a/pid-neu', pid: 80, pidStart: T - 50000, besitzer: null, ports: [] },
  { kennung: 'a/besitzer-pid-neu', pid: 52, pidStart: T + 600, besitzer: { pid: 20, start: T - 90000, name: 'claude.exe' }, ports: [] },
];
const r = assess(entries, procs);
const z = Object.fromEntries(r.entries.map((e) => [e.kennung, e.zustand]));
ok('D2 lebt', z['a/lebt'] === 'lebt', z['a/lebt']);
ok('D2 verwaist (Besitzer tot)', z['a/verwaist'] === 'verwaist', z['a/verwaist']);
ok('D2 tot (PID fehlt)', z['a/tot'] === 'tot', z['a/tot']);
ok('D2 tot (PID neu vergeben)', z['a/pid-neu'] === 'tot', z['a/pid-neu']);
ok('D2 verwaist (Besitzer-PID neu vergeben)', z['a/besitzer-pid-neu'] === 'verwaist', z['a/besitzer-pid-neu']);

// D3 ohne Kennung: Unterprozesse eingetragener Dienste zählen nicht; verwaiste werden beendet, Android nie
const u = Object.fromEntries(r.unregistered.map((x) => [x.pid, x]));
ok('D3 Unterprozess (51) gilt als eingetragen', !u[51]);
ok('D3 Laufzeit (52) gilt als eingetragen', !u[52]);
ok('D3 verwaister Java (60) wird beendet', u[60] && u[60].verwaist && u[60].beenden, JSON.stringify(u[60]));
ok('D3 Android mit Eltern tot (90) nur angezeigt', u[90] && u[90].verwaist && !u[90].beenden, JSON.stringify(u[90]));
ok('D3 http.server mit neu vergebener Eltern-PID (100) verwaist', u[100] && u[100].beenden, JSON.stringify(u[100]));
ok('D3 Testserver (70) ist eingetragen, nicht doppelt', !u[70]);

// D4 ohne Einträge: Emulator-Baum zählt einmal (oben), nicht je Unterprozess
const r2 = assess([], procs);
const pids = r2.unregistered.map((x) => x.pid).sort((a, b) => a - b);
ok('D4 nur oberster Prozess je Baum', !pids.includes(51) && !pids.includes(52) && pids.includes(50), pids.join(','));
ok('D4 Firebase mit lebenden Eltern bleibt', r2.unregistered.find((x) => x.pid === 50).beenden === false);

// D5 Dateiname
ok('D5 Kennung → Dateiname', fileName('myLangSite/e2e emulatoren') === 'myLangSite_e2e_emulatoren.json', fileName('myLangSite/e2e emulatoren'));

console.log(fails ? `dienste: ${n - fails}/${n} richtig` : `dienste: ${n}/${n} richtig`);
process.exit(fails ? 1 : 0);
