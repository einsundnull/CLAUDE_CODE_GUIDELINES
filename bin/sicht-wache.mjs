#!/usr/bin/env node
// sicht-wache.mjs — findet Bedienelemente, die sichtbar sein sollen, es aber nicht ganz sind: halb aus dem Bildschirm
// geschoben, von einem anderen Element überdeckt, oder Text, der über seinen eigenen Hintergrund hinausläuft.
// Regel: WEB_GUIDELINES_UNIVERSAL.md §40. Entstanden 2026-12-18 (Projekt German, User: „Die Legende wird außerhalb des
// Bildschirms angezeigt … und von der Seitenleiste überlagert. Elemente müssen immer sichtbar sein, wenn sie sichtbar
// sein sollen.“ und „der dunkle Hintergrund des Tooltips reicht nicht, um den Text vollständig zu hinterlegen“).
//
// AUFRUF (im Projekt-Root oder mit --root <ordner>):
//   node <guidelines>/bin/sicht-wache.mjs                jede Seite in Chrome ohne Fenster, Rechner (1280×900) + Telefon (390×844)
//   Optionen: --seiten a.html,b.html · --muster <regex> · --ohne <regex> · --geraete pc,telefon[,schmal] · --json · --alt
//             --baseline-schreiben · --rot (Selbstprobe) · --timeout <ms> je Seite · --ohne-klick (nur Phase 1+2) · --zeige-klicks
//   Ausnahmen mit Grund: <root>/sicht-wache.allow.txt   Zeile: REGEL | schlüssel  # Grund   (Schlüssel mit * = Präfix)
//   Altbestand (Ratsche, wird nur kleiner): <root>/sicht-wache.baseline.json
//   Projekt-Einstellungen (optional): <root>/sicht-wache.json  {"ohne": "<regex Seiten>", "warten": <ms nach dem Laden>}
//   Exit: 0 = keine neuen Fehler · 1 = neue Fehler · 2 = Bedienfehler
//
// WAS GEPRÜFT WIRD: Bedienoberfläche = alles in einem Element mit position fixed oder sticky (Leisten, Knöpfe, Felder,
//   Menüs, Tipps) und alles, was ein Knopf mit aria-expanded öffnet. Normaler Seiteninhalt, der beim Scrollen kommt,
//   zählt nicht. Ganz außerhalb liegende Teile gelten als absichtlich versteckt (zugeklappte Schublade).
//   Phase 1 nach dem Laden · Phase 2 jeder Tipp (Klasse *tip*/*tooltip*, role=tooltip) sichtbar gemacht wie beim Zeigen
//   mit der Maus · Phase 3 jeder Knopf mit aria-expanded="false" einmal geklickt, das Geöffnete geprüft, wieder zu.
//
// REGELN (alle F = Fehler)
//   S-RAUS      ein Element ragt teilweise über den Bildschirmrand (links, rechts, oben, unten). Gemessen wird der Teil,
//               den kein Vorfahre mit overflow abschneidet; liegt es in einem scrollbaren Kasten, zählt der Kasten.
//   S-VERDECKT  mindestens 2 von 15 Messpunkten eines Knopfs, Felds oder Texts gehören zu einem fremden Element, das
//               darüber liegt (Seitenleiste über Legende). Genannt wird das verdeckende Element.
//   S-BREIT     die Seite ist breiter als der Bildschirm (Tabelle, langes Feld), und feste Bedienteile liegen deshalb
//               rechts draußen, auch ganz (am Telefon wird die Seite so breit wie ihr Inhalt; fixed sitzt am Rand davon).
//   S-TEXT      Text eines Elements mit eigenem Hintergrund steht außerhalb dieses Hintergrunds (gemessen an den Zeilen
//               des Texts, overflow sichtbar): weiße Schrift steht dann auf dem hellen Seitenhintergrund.
//
// GRENZEN: Hover wird nachgestellt (Tipps sichtbar gemacht), nicht mit der Maus bewegt; Tipps mit display:none werden
//   als Block gezeigt. Menüs ohne aria-expanded öffnet die Prüfung nicht. Seiten hinter Anmeldung nur, soweit sie ohne
//   Anmeldung zeichnen. Was nur nach Eingaben erscheint, bleibt eine Klicktest-Zeile.
import { readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { walk, serve, launch, auswerten } from './_seiten-browser.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const has = (n) => args.includes(n);
const ROOT = path.resolve(opt('--root') || process.cwd());
const KONF = existsSync(path.join(ROOT, 'sicht-wache.json')) ? JSON.parse(readFileSync(path.join(ROOT, 'sicht-wache.json'), 'utf8')) : {};
const OHNE_EXTRA = opt('--ohne') || KONF.ohne ? new RegExp([opt('--ohne'), KONF.ohne].filter(Boolean).join('|')) : null;
const GERAETE = { pc: { w: 1280, h: 900, mobile: false, dpr: 1 }, telefon: { w: 390, h: 844, mobile: true, dpr: 3 },
  schmal: { w: 980, h: 760, mobile: false, dpr: 1 } };   // schmales Rechnerfenster (auch so zeichnet ein Telefon eine Seite ohne viewport-Angabe)

// Läuft in der Seite. window.__sicht(phase, nurNeu) liefert Funde; __sichtTipps(), __sichtKlick() für Phase 2 und 3.
const SONDE = `(() => {
  // Sichtbarer Ausschnitt (visualViewport), nicht die gedachte Fläche: am Telefon ist sie bei breiter Seite größer als der
  // Bildschirm (innerHeight 1629 bei 800 sichtbar), „fixed bottom:0“ liegt dann unter dem Bild (German 2026-12-18).
  const vv = () => window.visualViewport || { offsetLeft: 0, offsetTop: 0, width: document.documentElement.clientWidth, height: innerHeight };
  const X0 = () => vv().offsetLeft, Y0 = () => vv().offsetTop;
  const vw = () => vv().offsetLeft + vv().width, vh = () => vv().offsetTop + vv().height;
  const name = (el) => { if (!el || el.nodeType !== 1) return '?'; let s = el.tagName.toLowerCase(); if (el.id) return s + '#' + el.id;
    const c = [...el.classList].filter((x) => !/^(is-|has-)|(^|-)(open|active|on|show|shown|visible|hidden|collapsed|expanded)$/.test(x)).slice(0, 2);
    return s + (c.length ? '.' + c.join('.') : ''); };
  const pfad = (el) => { const p = []; for (let e = el; e && e.nodeType === 1 && e !== document.body && p.length < 3; e = e.parentElement) p.unshift(name(e)); return p.join(' > '); };
  const sichtbar = (el) => { if (!el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const bg = (el) => { const c = getComputedStyle(el).backgroundColor; const m = c.match(/[\\d.]+/g); if (!m) return false; return m.length < 4 ? true : +m[3] > 0.5; };
  const traegt = (el) => /^(button|a|input|select|textarea|img|svg|label)$/i.test(el.tagName)
    || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || bg(el);
  const imSvg = (el) => el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg';
  // Wurzeln der Bedienoberfläche: position fixed, oder sticky und gerade angeheftet (eine haftende Tabellen-Kopfzeile
  // mitten im Inhalt ist Inhalt, keine Leiste). Einmal je Seite gesucht (lange Seiten haben zehntausende Elemente);
  // nach einem Klick kommen neue feste Kinder von <body> (Schubladen, Dialoge) und das Ziel von aria-controls dazu.
  function wurzelnSuchen() { const r = []; for (const el of document.body.querySelectorAll('*')) { const cs = getComputedStyle(el), p = cs.position;
      if (p === 'fixed' || (p === 'sticky' && Math.abs(el.getBoundingClientRect().top - (parseFloat(cs.top) || 0)) < 2)) r.push(el); }
    return r.filter((el) => !r.some((o) => o !== el && o.contains(el))); }
  function wurzeln() { if (!window.__sichtW) window.__sichtW = wurzelnSuchen();
    const neu = [...document.body.children].filter((c) => !window.__sichtW.includes(c) && getComputedStyle(c).position === 'fixed');
    return window.__sichtW.filter((w) => w && w.isConnected).concat(neu); }
  function kandidaten(extra) { const out = new Set(); for (const w of wurzeln().concat(extra || []).filter(Boolean)) { out.add(w); w.querySelectorAll('*').forEach((e) => out.add(e)); }
    return [...out].filter((e) => !imSvg(e) && sichtbar(e) && traegt(e)); }
  // Teil des Elements, den kein Vorfahre abschneidet; scroller = Vorfahre mit overflow auto/scroll (dann prüft man ihn)
  function wirksam(el) { let r = el.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom, scroller = false;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const q = a.getBoundingClientRect();
        if (/(auto|scroll)/.test(cs.overflowX + cs.overflowY) && a !== document.body) scroller = true;
        L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom); } }
    return { L, T, R, B, leer: R - L < 1 || B - T < 1, scroller }; }
  // Wie weit ragt eigener Text (nicht in einem eigenen Kasten mit Hintergrund, nicht abgeschnitten, nicht absolut
  // gesetzt) über den Kasten des Elements hinaus? Gemessen an den Zeilen-Rechtecken des Texts.
  function textUeber(el) { const r = el.getBoundingClientRect(); let dx = 0, dy = 0;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.textContent.trim()) continue; let weg = false;
      for (let a = n.parentElement; a && a !== el; a = a.parentElement) { const cs = getComputedStyle(a);
        if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || bg(a) || cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { weg = true; break; } }
      if (weg) continue; const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { dx = Math.max(dx, r.left - q.left, q.right - r.right); dy = Math.max(dy, r.top - q.top, q.bottom - r.bottom); } }
    return [Math.round(dx), Math.round(dy)]; }
  function pruefe(el, phase, f, raus) {
    const w = wirksam(el); if (w.leer) return;
    const W = vw(), H = vh();
    const x0 = X0(), y0 = Y0();
    const ganzDraussen = w.R <= x0 || w.B <= y0 || w.L >= W || w.T >= H;
    if (ganzDraussen) return;
    const inhalt = (el.textContent || '').trim() || /^(input|select|textarea|img|svg)$/i.test(el.tagName) || el.querySelector('img, svg, input, select, textarea');
    if (inhalt && !w.scroller && (w.L < x0 - 1 || w.T < y0 - 1 || w.R > W + 1 || w.B > H + 1)) {
      let vorfahrGemeldet = false; for (let a = el.parentElement; a; a = a.parentElement) if (raus.has(a)) { vorfahrGemeldet = true; break; }
      if (!vorfahrGemeldet) { raus.add(el);
        const seite = [w.L < x0 - 1 ? 'links ' + Math.round(x0 - w.L) : '', w.R > W + 1 ? 'rechts ' + Math.round(w.R - W) : '', w.T < y0 - 1 ? 'oben ' + Math.round(y0 - w.T) : '', w.B > H + 1 ? 'unten ' + Math.round(w.B - H) : ''].filter(Boolean).join(', ');
        f.push({ regel: 'S-RAUS', el: pfad(el), text: 'ragt aus dem Bildschirm (' + seite + ' px)', phase }); }
      else raus.add(el);
    }
    const cs = getComputedStyle(el);
    if (bg(el) && cs.overflowX === 'visible' && cs.overflowY === 'visible' && !/^(input|select|textarea|img)$/i.test(el.tagName)) {
      const [dx, dy] = textUeber(el);
      if (dx > 2 || dy > 2) f.push({ regel: 'S-TEXT', el: pfad(el), text: 'Text läuft über den eigenen Hintergrund (' + [dx > 2 ? dx + ' px breiter' : '', dy > 2 ? dy + ' px höher' : ''].filter(Boolean).join(', ') + ')', phase });
    }
    const fuehrt = /^(button|a|input|select|textarea|label)$/i.test(el.tagName) || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!fuehrt || !inhalt) return;   // leere Knöpfe (Abdeckung hinter einer Schublade) sieht niemand
    const alt = el.style.getPropertyValue('pointer-events'), prio = el.style.getPropertyPriority('pointer-events');
    el.style.setProperty('pointer-events', 'auto', 'important');
    const L = Math.max(w.L, x0), T = Math.max(w.T, y0), R = Math.min(w.R, W), B = Math.min(w.B, H);
    // 15 Punkte bis nah an die Ränder: ein runder Knopf über dem Zeilenende (Augen-Knopf über der Sprachkarte) traf vorher keinen
    const punkte = []; for (const y of [0.25, 0.5, 0.75]) for (const x of [0.05, 0.275, 0.5, 0.725, 0.95]) punkte.push([L + (R - L) * x, T + (B - T) * y]);
    // runde Ecken: Punkte außerhalb der Rundung gehören nicht zum Element (sonst „verdeckt“ der Hintergrund einen runden Knopf)
    const br = el.getBoundingClientRect(), rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, br.width / 2, br.height / 2);
    const innen = ([x, y]) => { const dx = Math.max(br.left + rad - x, 0, x - (br.right - rad)), dy = Math.max(br.top + rad - y, 0, y - (br.bottom - rad)); return dx * dx + dy * dy <= rad * rad; };
    for (let i = punkte.length - 1; i >= 0; i--) if (!innen(punkte[i])) punkte.splice(i, 1);
    const zaehl = new Map();
    // Gewollte Überlagerungen: (a) el liegt in einem scrollbaren Kasten und der Verdecker auch (haftende Kopf-/Fußzeile
    // im selben Kasten: Scrollen holt el hervor); (b) Geschwister gleicher Art und Klasse übereinander (Regler mit zwei
    // Griffen = zwei input[type=range] aufeinander).
    let scroller = null; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (/(auto|scroll)/.test(c.overflowY + c.overflowX)) { scroller = a; break; } }
    const gewollt = (h) => (scroller && scroller.contains(h)) || (h.parentElement === el.parentElement && h.tagName === el.tagName && h.className === el.className);
    for (const [x, y] of punkte) { const hit = document.elementFromPoint(x, y); if (!hit || el.contains(hit) || hit.contains(el) || gewollt(hit)) continue;
      // Treffer je überdeckendem Baustein zählen: Knopf und sein Bild darin sind EIN Verdecker. Baustein = höchster
      // Vorfahre des Treffers, der das geprüfte Element nicht enthält.
      let k = hit; while (k.parentElement && k.parentElement !== document.body && !k.parentElement.contains(el)) k = k.parentElement;
      const z = zaehl.get(k) || { n: 0, hit }; z.n++; zaehl.set(k, z); }
    el.style.setProperty('pointer-events', alt, prio);
    for (const [, { n, hit: h0 }] of zaehl) if (n >= 2) { const hit = (h0.closest && h0.closest('button, a, input, select, label')) || h0; f.push({ regel: 'S-VERDECKT', el: pfad(el), von: pfad(hit), text: 'verdeckt von ' + pfad(hit) + ' (' + n + ' von 15 Punkten)', phase }); break; }
  }
  // Offener Dialog (modal): alles dahinter ist absichtlich abgedeckt. Dann zählt nur, was im Dialog liegt.
  // Erkannt: <dialog> im Modal-Zustand, aria-modal="true", oder eine feste Fläche über mindestens 90 % des Bildschirms,
  // die Klicks abfängt (auch durchsichtig: Abdeckung hinter einer Schublade). Geprüft wird, was darüber liegt.
  // Abdeckungen: Flächen, die alles dahinter absichtlich verdecken. <dialog> im Modal-Zustand (alles außerhalb ist
  // gesperrt), sonst jede feste Fläche über mindestens 90 % des Bildschirms, die Klicks abfängt (auch durchsichtig) — dazu
  // zählt die feste Hülle um ein aria-modal-Fenster.
  function abdeckungen() {
    const m = document.querySelector('dialog:modal'); if (m) return { modal: m, flaechen: [] };
    const fl = [];
    for (const w of wurzeln()) { if (getComputedStyle(w).position !== 'fixed' || !sichtbar(w)) continue; const r = w.getBoundingClientRect();
      const flaeche = Math.max(0, Math.min(r.right, vw()) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh()) - Math.max(r.top, 0));
      if (flaeche >= 0.9 * vw() * vh() && getComputedStyle(w).pointerEvents !== 'none') fl.push(w); }
    return { modal: null, flaechen: fl }; }
  // Liegt el hinter einer Abdeckung? (die Abdeckung steht an der Mitte von el im Stapel über el)
  function dahinter(el, ab) { if (ab.modal) return !ab.modal.contains(el);
    const r = el.getBoundingClientRect();
    const st = document.elementsFromPoint(Math.min(Math.max(r.left + r.width / 2, 0), vw() - 1), Math.min(Math.max(r.top + r.height / 2, 0), vh() - 1));
    const iE = st.findIndex((e) => e === el || el.contains(e));
    return ab.flaechen.some((d) => { if (d.contains(el)) return false; const iD = st.findIndex((e) => e === d || d.contains(e)); return iD >= 0 && (iE < 0 || iD < iE); }); }
  // S-BREIT: die Seite ist breiter als der Bildschirm, und feste Bedienteile liegen deshalb (teilweise oder ganz) rechts
  // außerhalb. Ganz außerhalb gilt sonst als absichtlich versteckt — hier nicht: man erreicht sie nur durch Wischen.
  window.__sichtBreit = () => { const de = document.documentElement, sw = de.scrollWidth, x0 = X0(), y0 = Y0(), W = vw(), H = vh();
    // Gedachte Fläche größer als der sichtbare Ausschnitt (Seite breiter als das Telefon): „fixed“ hängt an ihrem Rand.
    // Toleranz 20 px: am Rechner ist innerWidth um die Bildlaufleiste (15–17 px) größer als der Ausschnitt — keine breitere Seite
    if (innerWidth <= W - x0 + 20 && innerHeight <= H - y0 + 20) return [];
    const weg = wurzeln().filter((w) => { if (getComputedStyle(w).position !== 'fixed' || !sichtbar(w) || !(w.textContent || '').trim()) return false;
      const r = w.getBoundingClientRect(); if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) return false;   // ganz außerhalb auch der gedachten Fläche: Schublade
      return r.right > W + 1 || r.bottom > H + 1 || r.left < x0 - 1 || r.top < y0 - 1; });
    return weg.length ? [{ regel: 'S-BREIT', el: 'html', text: 'Seite ist ' + sw + ' px breit bei ' + Math.round(W - x0) + ' px Bildschirm; feste Teile liegen draußen: ' + weg.slice(0, 3).map(pfad).join(', '), phase: 'nach dem Laden' }] : []; };
  window.__sicht = (phase, extra, nur) => { const f = [], raus = new Set(); const ab = abdeckungen();
    for (const el of (nur || kandidaten(extra))) { if (dahinter(el, ab)) continue; pruefe(el, phase, f, raus); } return f; };
  window.__sichtTipps = () => { const f = []; const tipps = [...document.querySelectorAll('[role=tooltip], [class*="tip"], [class*="tooltip"]')]
      .filter((t) => [...t.classList].some((c) => /(^|[-_])(tip|tooltip)s?([-_]|$)/i.test(c)) || t.getAttribute('role') === 'tooltip')
      .filter((t) => { const r = t.closest('*'); return r; });
    for (const t of tipps) { const vor = t.getAttribute('style');
      if (getComputedStyle(t).display === 'none') t.style.setProperty('display', 'block', 'important');
      t.style.setProperty('transition', 'none', 'important'); t.style.setProperty('opacity', '1', 'important'); t.style.setProperty('visibility', 'visible', 'important');
      for (let a = t.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).display === 'none') { t.__ausgelassen = true; break; } }
      if (!t.__ausgelassen && sichtbar(t)) { const raus = new Set(); const els = [t, ...t.querySelectorAll('*')].filter((e) => !imSvg(e) && sichtbar(e) && traegt(e));
        const ab = abdeckungen(); for (const el of els) { if (!dahinter(el, ab)) pruefe(el, 'Tipp', f, raus); } }
      if (vor == null) t.removeAttribute('style'); else t.setAttribute('style', vor); }
    return f; };
  // Knöpfe in festen/haftenden Leisten zuerst (dort sitzt die Bedienung), dann der Rest der Seite
  window.__sichtKnoepfe = () => { const fest = new Set(); for (const w of wurzeln()) w.querySelectorAll('[aria-expanded="false"]').forEach((b) => fest.add(b));
    return [...fest, ...[...document.querySelectorAll('[aria-expanded="false"]')].filter((b) => !fest.has(b))].filter((b) => sichtbar(b)).map((b, i) => { b.setAttribute('data-sicht-knopf', i); return { i, name: pfad(b), ziel: b.getAttribute('aria-controls') || '' }; }); };
  window.__sichtVorher = () => { window.__sichtAlt = new Set(kandidaten()); };
  // Links nicht verlassen: ein Klick auf einen Menü-Link öffnet sonst eine andere Seite (Sonde weg). Eigene Klick-Zuhörer
  // der Seite laufen weiter, nur das Navigieren selbst unterbleibt.
  window.addEventListener('click', (e) => { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (a && window.__sichtKlickt) e.preventDefault(); }, true);
  window.__sichtNach = (i) => { if (!window.__sichtAlt) return []; const b = document.querySelector('[data-sicht-knopf="' + i + '"]'); const z = b && b.getAttribute('aria-controls') && document.getElementById(b.getAttribute('aria-controls'));
    const neu = kandidaten(z ? [z] : []).filter((e) => !window.__sichtAlt.has(e));
    return window.__sicht('nach Klick auf ' + pfad(b), null, neu); };
})();`;

async function pruefeSeiten(pages, root = ROOT) {
  const server = await serve(root);
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch('sicht-wache');
  const timeout = Number(opt('--timeout') || 15000); const warten = Number(KONF.warten || 1800);
  const geraete = (opt('--geraete') || 'pc,telefon').split(',').filter((g) => GERAETE[g]);
  const funde = [];
  const ev = async (expression, sessionId) => { const r = await b.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (const rel of pages) for (const g of geraete) {
      const G = GERAETE[g];
      const { targetId } = await b.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
      let loaded = false; const l = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') loaded = true; };
      b.listeners.add(l);
      const melde = (list) => { for (const x of list) funde.push({ regel: x.regel, key: `${rel}|${g}|${x.el}${x.von ? '|' + x.von : ''}`, text: `${rel} [${g}, ${x.phase}]: ${x.el} — ${x.text}` }); };
      try {
        await b.send('Page.enable', {}, sessionId);
        await b.send('Emulation.setDeviceMetricsOverride', { width: G.w, height: G.h, deviceScaleFactor: G.dpr, mobile: G.mobile }, sessionId);
        if (G.mobile) await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sessionId);
        await b.send('Page.addScriptToEvaluateOnNewDocument', { source: SONDE }, sessionId);
        await b.send('Page.navigate', { url: base + '/' + rel.split('/').map(encodeURIComponent).join('/') }, sessionId);
        const t0 = Date.now(); while (!loaded && Date.now() - t0 < timeout) await pause(50);
        await pause(warten);
        if (!await ev('typeof window.__sicht === "function"', sessionId)) { funde.push({ regel: 'S-FEHLT', key: `${rel}|${g}`, text: `${rel} [${g}]: Sonde lief nicht (Seite leitet um oder lädt nicht)` }); continue; }
        const phase = async (expr, wo) => { try { melde(await ev(expr, sessionId)); } catch (e) { funde.push({ regel: 'S-FEHLT', key: `${rel}|${g}|${wo}`, text: `${rel} [${g}, ${wo}]: ${e.message.split('\n')[0]}` }); } };
        await phase('window.__sicht("nach dem Laden")', 'Laden');
        await phase('window.__sichtTipps()', 'Tipps');
        await phase('window.__sichtBreit()', 'Breite');
        if (!has('--ohne-klick')) {
          const knoepfe = await ev('window.__sichtKnoepfe()', sessionId);
          const schonGeklickt = new Set();   // gleich gebaute Knöpfe (jede Zeile einer Liste) nur einmal
          for (const k of knoepfe) {
            if (schonGeklickt.has(k.name) || schonGeklickt.size >= 30) continue; schonGeklickt.add(k.name);
            await ev('window.__sichtVorher()', sessionId);
            const ok = await ev(`(() => { const b = document.querySelector('[data-sicht-knopf="${k.i}"]'); if (!b || !b.isConnected) return false; window.__sichtKlickt = true; b.click(); window.__sichtKlickt = false; return true; })()`, sessionId);
            if (!ok) continue;
            if (has('--zeige-klicks')) process.stderr.write('\n  Klick ' + k.i + ': ' + k.name);
            await pause(350);
            await phase(`window.__sichtNach(${k.i})`, 'Klick ' + k.name);
            await ev(`(() => { const b = document.querySelector('[data-sicht-knopf="${k.i}"]'); if (b && b.getAttribute('aria-expanded') === 'true') { window.__sichtKlickt = true; b.click(); window.__sichtKlickt = false; }
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); })()`, sessionId);
            await pause(150);
          }
        }
      } catch (e) {
        funde.push({ regel: 'S-FEHLT', key: `${rel}|${g}`, text: `${rel} [${g}]: ${e.message}` });
      } finally {
        b.listeners.delete(l);
        try { await b.send('Target.closeTarget', { targetId }); } catch { /* zu */ }
      }
      process.stderr.write('.');
    }
  } finally { process.stderr.write('\n'); await b.close(); server.close(); }
  // gleiche Meldung (Seite, Gerät, Element) nur einmal
  const seen = new Set(); return funde.filter((f) => { const k = f.regel + '|' + f.key; if (seen.has(k)) return false; seen.add(k); return true; });
}

// ---------------------------------------------------------------- Selbstprobe
async function rot() {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'sicht-rot-'));
  const w = (n, t) => writeFileSync(path.join(tmp, n), t);
  const kopf = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>x</title><style>body{margin:0;font:14px Arial}'
    + '.leiste{position:fixed;left:16px;bottom:16px;z-index:5;display:flex;gap:8px}'
    + '.knopf{position:relative;background:#235;color:#fff;border:0;padding:8px 12px;white-space:nowrap}'
    + '.knopf-tip{position:absolute;left:0;bottom:120%;width:120px;background:#111;color:#fff;padding:4px;opacity:0;visibility:hidden}'
    + '.feld{position:absolute;bottom:44px;width:260px;background:#fff;color:#123;padding:8px;box-shadow:0 2px 8px #0004}'
    + '.feld[hidden]{display:none}.toggle{position:fixed;left:0;top:40px;width:200px;height:120px;background:#357;z-index:50;color:#fff}'
    + '.schublade{position:fixed;left:-300px;top:0;width:280px;height:100vh;background:#eee}'
    + '.liste{position:fixed;right:8px;top:8px;width:140px;max-height:200px;overflow:auto;background:#fff}.liste div{height:40px}</style></head><body>';
  // schlecht: Tipp läuft über (nowrap), Feld öffnet nach links aus dem Bild, Feld liegt unter einem höheren fixed Element
  w('schlecht.html', kopf + '<div class="toggle">Seitenleiste</div><div class="leiste">'
    + '<button class="knopf">Hilfe<span class="knopf-tip">Dieser Hinweis ist viel zu lang für seinen Kasten</span></button>'
    + '<span style="position:relative"><button class="knopf" aria-expanded="false" aria-controls="f1" onclick="var f=document.getElementById(\'f1\');f.hidden=!f.hidden;this.setAttribute(\'aria-expanded\',String(!f.hidden))">Legende</button>'
    + '<div class="feld" id="f1" hidden style="right:0">Zeile eins der Legende<br>Zeile zwei<br>Zeile drei<br>Zeile vier<br>Zeile fünf<br>Zeile sechs<br>Zeile sieben<br>Zeile acht<br>Zeile neun<br>Zeile zehn<br>Zeile elf<br>Zeile zwölf<br>Zeile dreizehn<br>Zeile vierzehn<br>Zeile fünfzehn</div></span></div>'
    + '<div style="position:fixed;left:20px;top:60px;z-index:4;background:#fff">Wichtiger Hinweis unter der Leiste</div></body></html>');
  // gut: Tipp bricht um, Feld öffnet nach rechts, Schublade ganz draußen, Liste scrollt in ihrem Kasten
  w('gut.html', kopf + '<div class="schublade">Menü</div><div class="liste">' + '<div>Eintrag</div>'.repeat(12) + '</div><div class="leiste">'
    + '<button class="knopf">Hilfe<span class="knopf-tip" style="white-space:normal">Dieser Hinweis ist viel zu lang für seinen Kasten</span></button>'
    + '<span style="position:relative"><button class="knopf" aria-expanded="false" aria-controls="f1" onclick="var f=document.getElementById(\'f1\');f.hidden=!f.hidden;this.setAttribute(\'aria-expanded\',String(!f.hidden))">Legende</button>'
    + '<div class="feld" id="f1" hidden style="left:0">Zeile eins<br>Zeile zwei</div></span></div></body></html>');
  // gut-dialog: ein offener Dialog deckt die Leiste ab — gewollt, darf nicht als verdeckt gelten
  w('gut-dialog.html', kopf + '<div class="leiste"><button class="knopf">Speichern</button></div>'
    + '<div style="position:fixed;inset:0;background:#0008;z-index:99"><div role="dialog" aria-modal="true" style="margin:80px auto;width:220px;background:#fff;padding:12px">Bitte anmelden</div></div></body></html>');
  const fehler = [];
  w('breit.html', kopf + '<div style="position:fixed;top:8px;right:8px;background:#235;color:#fff;padding:6px">Auge</div><div style="position:fixed;left:0;bottom:0;background:#235;color:#fff;padding:6px">Leiste unten</div><table style="width:900px"><tr><td>breite Tabelle</td></tr></table></body></html>');
  const funde = await pruefeSeiten(['schlecht.html', 'gut.html', 'gut-dialog.html', 'breit.html'], tmp);
  const s = funde.filter((f) => f.key.startsWith('schlecht'));
  if (!s.some((f) => f.regel === 'S-TEXT' && /knopf-tip/.test(f.key))) fehler.push('S-TEXT feuert nicht (Tipp läuft über)');
  if (!s.some((f) => f.regel === 'S-RAUS' && /#f1/.test(f.key) && /Klick/.test(f.text))) fehler.push('S-RAUS feuert nicht (Feld nach Klick links aus dem Bild)');
  if (!s.some((f) => f.regel === 'S-VERDECKT' && /toggle/.test(f.key))) fehler.push('S-VERDECKT feuert nicht (Hinweis unter der Leiste)');
  const g = funde.filter((f) => f.key.startsWith('gut'));
  if (!funde.some((f) => f.regel === 'S-BREIT' && f.key.startsWith('breit.html|telefon'))) fehler.push('S-BREIT feuert nicht (breite Tabelle schiebt festen Knopf hinaus)');
  if (g.length) fehler.push('gut.html meldet: ' + g.map((f) => f.text).join(' | '));
  rmSync(tmp, { recursive: true, force: true });
  console.log(fehler.length ? 'sicht-wache --rot: FEHLER\n  ' + fehler.join('\n  ') : 'sicht-wache --rot: ok (jede Regel feuert am schlechten Beispiel, das gute bleibt still)');
  process.exit(fehler.length ? 1 : 0);
}

// ---------------------------------------------------------------- Start
if (has('--rot')) { await rot(); } else {
  if (!existsSync(ROOT)) { console.log('sicht-wache: Ordner fehlt: ' + ROOT); process.exit(2); }
  let pages = opt('--seiten') ? opt('--seiten').split(',') : walk(ROOT, OHNE_EXTRA).filter((r) => /\.html?$/i.test(r));
  if (opt('--muster')) pages = pages.filter((p) => new RegExp(opt('--muster')).test(p));
  pages = pages.filter((p) => !/<meta[^>]+http-equiv\s*=\s*["']refresh/i.test(readFileSync(path.join(ROOT, p), 'utf8')));
  process.stderr.write(`sicht-wache: ${pages.length} Seiten im Browser `);
  const funde = await pruefeSeiten(pages);
  auswerten({ name: 'sicht-wache', root: ROOT, funde, args });
}
