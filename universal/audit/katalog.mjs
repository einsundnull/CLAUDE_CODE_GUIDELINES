// katalog.mjs — der Fehlerkatalog als Objekte (eine Quelle: katalog-1.mjs für alle, katalog-2.mjs nach Projektart).
// Leser: bin/audit-profil.mjs (Scanner, Prompt, Lern-Seite). Regeln dazu: universal/AUDIT_UNIVERSAL.md
import { TEIL_1 } from './katalog-1.mjs';
import { TEIL_2 } from './katalog-2.mjs';
import { WERKZEUGE as ROH } from './werkzeuge.mjs';

const FELDER = ['id', 'name', 'en', 'schwere', 'was', 'beispiel', 'erkennen', 'vermeiden', 'pruefen'];
/** Rolle: Zeile des Katalogs → Objekt. Wirft bei falscher Form (dann stimmt die Quelle nicht). */
export function eintrag(zeile) {
    if (!Array.isArray(zeile) || zeile.length !== FELDER.length || zeile.some((x) => typeof x !== 'string' || !x)) throw new Error('Katalog: Zeile unvollständig: ' + JSON.stringify(zeile).slice(0, 120));
    const e = Object.fromEntries(FELDER.map((f, i) => [f, zeile[i]]));
    if (!['HOCH', 'MITTEL', 'NIEDRIG'].includes(e.schwere)) throw new Error('Katalog: Schwere unbekannt bei ' + e.id);
    return e;
}
export function modul(m) {
    const eintraege = m.eintraege.map(eintrag);
    for (const e of eintraege) if (!new RegExp(`^${m.id}-\\d\\d$`).test(e.id)) throw new Error(`Katalog: Kennung ${e.id} passt nicht zu ${m.id}`);
    if (!m.immer && !m.signale) throw new Error(`Katalog: ${m.id} hat weder „immer“ noch „signale“`);
    return { ...m, eintraege };
}
export const MODULE = [...TEIL_1, ...TEIL_2].map(modul);
{
    const alle = MODULE.flatMap((m) => [m.id, ...m.eintraege.map((e) => e.id)]);
    const doppelt = alle.filter((x, i) => alle.indexOf(x) !== i);
    if (doppelt.length) throw new Error('Katalog: doppelte Kennung ' + doppelt.join(', '));
}
export const WERKZEUGE = ROH.map(([name, fuer, was, findet, findetNicht, module]) => {
    for (const id of module) if (!MODULE.some((m) => m.id === id)) throw new Error(`Werkzeug ${name}: Modul ${id} gibt es nicht`);
    return { name, fuer, was, findet, findetNicht, module };
});
