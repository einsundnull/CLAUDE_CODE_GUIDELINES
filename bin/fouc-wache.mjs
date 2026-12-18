#!/usr/bin/env node
// fouc-wache.mjs — findet Seiten, die beim Öffnen oder Neuladen kurz ungestylt oder springend erscheinen
// (FOUC = „Flash of Unstyled Content“: Knöpfe ohne Aussehen, Text in falscher Schrift, Leisten, die nachrücken).
// Regel: WEB_GUIDELINES_UNIVERSAL.md §39. Entstanden 2026-12-16 (Projekt German, User: „Glitches beim Laden, weil das
// CSS noch nicht geladen ist, bevor der Inhalt angezeigt wird … passiert nicht nur in diesem Projekt“).
//
// AUFRUF (im Projekt-Root oder mit --root <ordner>):
//   node <guidelines>/bin/fouc-wache.mjs                 Quelltext-Prüfung (ohne Browser, schnell, auch in der CI)
//   node <guidelines>/bin/fouc-wache.mjs --browser       zusätzlich jede Seite in Chrome ohne Fenster laden und messen
//   Optionen: --seiten a.html,b.html · --muster <regex> · --ohne <regex> (Ordner/Seiten auslassen, zusätzlich)
//             --json · --alt (Altbestand einzeln zeigen) · --baseline-schreiben · --rot (Selbstprobe)
//             --latenz <ms> (Browser: künstliche Netz-Verzögerung je Anfrage, Standard 80) · --timeout <ms> je Seite
//             --reparieren [--schreiben] (nur Q-PAAR: fehlende <link> vor </head> eintragen; ohne --schreiben Trockenlauf)
//   Ausnahmen mit Grund: <root>/fouc-wache.allow.txt   Zeile: REGEL | schlüssel  # Grund
//   Altbestand (Ratsche, wird nur kleiner): <root>/fouc-wache.baseline.json
//   Exit: 0 = keine neuen Fehler · 1 = neue Fehler · 2 = Bedienfehler
//
// REGELN (F = Fehler, W = Warnung). Q = Quelltext, B = Browser.
//   Q-BODY-CSS   F  <link rel="stylesheet"> steht im <body>: alles darüber erscheint ungestylt, bis die Datei da ist
//   Q-ASYNC-CSS  F  Stylesheet absichtlich nicht blockierend (media="print" onload=…, rel=preload as=style onload=…)
//                   ohne dass das nötige CSS schon inline im <head> steht -> Seite blitzt ungestylt auf
//   Q-JS-CSS     W  Skript hängt zur Laufzeit ein <link rel=stylesheet> ein. Script-eingefügte Stylesheets blockieren das
//                   Zeichnen NICHT. Ob es sichtbar wird, misst B-SPAET-CSS; im Quelltext nur der Hinweis
//   Q-IMPORT     W  @import in CSS: die Datei wird erst nach der ersten geladen (Wasserfall, späteres erstes Bild)
//   Q-PAAR       F  Projekt-Paar verletzt: Seite lädt Skript X, aber das Pflicht-CSS Y steht nicht im <head>
//                   (<root>/fouc-wache.json: {"paare":[{"skript":"js/x.js","css":["css/x.css"]}], "ohne":"<regex>"}).
//                   Das ist der projektspezifische Teil: Module, die Oberfläche bauen, haben ihr CSS als Datei.
//                   --reparieren zeigt die fehlenden <link> (Trockenlauf), --reparieren --schreiben trägt sie vor </head> ein.
//   Q-BEGLEITER  F  Projekt-Begleiter verletzt: Seite lädt Skript X, aber nicht das Begleit-Skript Y
//                   (fouc-wache.json: {"begleiter":[{"wenn":["js/a.js"],"dann":"js/b.js","ohne":"<regex Seiten>","_grund":"…"}]}).
//                   Beispiel German: wer die Bedienleiste lädt, lädt auch js/seite-bereit.js (WEB §39 Nr. 9), sonst springt
//                   die neue Seite beim Laden — der Browser-Lauf fände es erst Minuten später, der Commit-Hook sofort.
//   Q-FONT       W  @font-face ohne font-display (Text unsichtbar bis die Schrift da ist) bzw. Google-Fonts-Link ohne display=
//   B-SPAET-CSS  F  ein Stylesheet, das das Zeichnen nicht blockiert hat (renderBlockingStatus „non-blocking“ oder per
//                   Skript eingefügt), trifft beim Eintreffen sichtbare Elemente: genau diese sahen vorher anders aus
//   B-SPAET-STYLE F ein <style> kommt NACH dem ersten Bild und trifft schon sichtbare Elemente (Skript baut erst die
//                   Knöpfe, dann ihr CSS)
//   B-SPRUNG     W  Layout-Verschiebung beim Laden ohne Benutzer-Eingabe (CLS-Summe > 0,01; Quelle genannt). F ab 0,1
//   B-WANDERT    F  ein Teil, den der Nutzer schon sieht (Titel, Tabelle, Blatt, Knopf, Kind des <body> …), steht später
//                   woanders, ohne Eingabe (ab 8 px; W „B-WANDERT-W“ ab 3 px). Misst, was zu SEHEN ist (checkVisibility
//                   mit opacity/visibility der Vorfahren), nicht Chromes CLS-Zahl: CLS gewichtet einen 62-px-Ruck des
//                   Blatts mit 0,03 (unter der Fehlergrenze) und zählt dafür einen unsichtbaren <body> mit (German 2026-12-18,
//                   Übungsseiten: Blatt rückte nach 1,5 s, als die Seitenleiste rechts kam). Antwort: WEB §39 Nr. 9.
//                   B-SPRUNG zählt seitdem nur Sichtbares; einen Ruck, den Chrome nur dem <body> zuschreibt, nur, wenn
//                   B-WANDERT dabei sichtbare Teile wandern sah (Seite hält alles unter der Navbar bis „fertig“ verborgen).
//   B-ZUSTAND    W  Klassen an <html>/<body> wechseln NACH dem ersten Bild (gespeicherte Einstellung wird zu spät
//                   angewandt: Seite erscheint erst im Standard-Zustand, dann umgeschaltet)
//   B-ROH        F  ein großes Element (ab 5 % des Fensters) war in einem gezeichneten Bild zu sehen und wurde danach vom
//                   Skript entfernt (nur Elemente aus dem HTML-Quelltext): die Seite zeigt erst eine Rohfassung (z. B. breite Tabellen), die ein Skript dann
//                   ersetzt. CLS zählt das nicht, weil nichts verschoben, sondern ausgetauscht wird (German 2026-12-17,
//                   Übungsseiten: rohe .ex-section vor dem A4-Umbau). Antwort: Rohfassung per CSS verbergen, bis das
//                   Skript fertig ist. Ein absichtlicher Lade-Platzhalter trägt data-fouc-platzhalter.
//
// GRENZEN: Der Browser-Teil misst ein Fenster 1280×900, frisches Profil (kein Cache = schlimmster Fall), eine
//   Verzögerung je Anfrage (--latenz). Inhalte hinter Anmeldung sieht er nur, soweit die Seite ohne Anmeldung zeichnet.
//   Was nur auf dem Telefon oder nach Klick erscheint, bleibt eine Klicktest-Zeile.
import { readFileSync, existsSync, rmSync, mkdtempSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { walk as walkRoot, serve, launch as launchBrowser, auswerten as auswertenGemeinsam } from './_seiten-browser.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const has = (n) => args.includes(n);
const ROOT = path.resolve(opt('--root') || process.cwd());
const KONF = existsSync(path.join(ROOT, 'fouc-wache.json')) ? JSON.parse(readFileSync(path.join(ROOT, 'fouc-wache.json'), 'utf8')) : {};
const OHNE_EXTRA = opt('--ohne') || KONF.ohne ? new RegExp([opt('--ohne'), KONF.ohne].filter(Boolean).join('|')) : null;

// ---------------------------------------------------------------- Dateien
const walk = (root) => walkRoot(root, OHNE_EXTRA);

// ---------------------------------------------------------------- Quelltext-Regeln
const STYLESHEET_LINK = /<link\b[^>]*\brel\s*=\s*["']?stylesheet\b[^>]*>/gi;
export function pruefeHtml(rel, html) {
  const f = [];
  const zeile = (idx) => html.slice(0, idx).split('\n').length;
  const ohneKommentar = html.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const bodyAt = ohneKommentar.search(/<body\b/i);
  const headEnd = ohneKommentar.search(/<\/head>/i);
  const headInline = ohneKommentar.slice(0, headEnd < 0 ? 0 : headEnd).match(/<style\b[^>]*>([\s\S]*?)<\/style>/gi) || [];
  const inlineCss = headInline.join('').replace(/<\/?style[^>]*>/gi, '').trim().length;
  for (const m of ohneKommentar.matchAll(STYLESHEET_LINK)) {
    const tag = m[0]; const href = (/href\s*=\s*["']([^"']+)/i.exec(tag) || [])[1] || '?';
    if (bodyAt >= 0 && m.index > bodyAt) f.push({ regel: 'Q-BODY-CSS', key: `${rel}|${href}`, text: `${rel}:${zeile(m.index)} Stylesheet ${href} steht im <body> — gehört in den <head>` });
    if (/\bmedia\s*=\s*["']print["'][^>]*\bonload\s*=/i.test(tag) && inlineCss < 200) f.push({ regel: 'Q-ASYNC-CSS', key: `${rel}|${href}`, text: `${rel}:${zeile(m.index)} ${href} lädt absichtlich spät (media=print onload), ohne Inline-CSS im <head>` });
  }
  for (const m of ohneKommentar.matchAll(/<link\b[^>]*\brel\s*=\s*["']?preload\b[^>]*\bas\s*=\s*["']?style\b[^>]*\bonload\s*=[^>]*>/gi)) {
    const href = (/href\s*=\s*["']([^"']+)/i.exec(m[0]) || [])[1] || '?';
    if (inlineCss < 200) f.push({ regel: 'Q-ASYNC-CSS', key: `${rel}|${href}`, text: `${rel}:${zeile(m.index)} ${href} lädt per preload+onload, ohne Inline-CSS im <head>` });
  }
  for (const m of ohneKommentar.matchAll(/<link\b[^>]*href\s*=\s*["'](https:\/\/fonts\.googleapis\.com\/css[^"']*)["'][^>]*>/gi)) {
    if (!/[?&]display=/.test(m[1])) f.push({ regel: 'Q-FONT', key: `${rel}|googlefonts`, text: `${rel}:${zeile(m.index)} Google-Fonts-Link ohne &display=swap (Text unsichtbar, bis die Schrift da ist)` });
  }
  return f;
}

export function pruefeCss(rel, css) {
  const f = [];
  const ohne = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const zeile = (idx) => ohne.slice(0, idx).split('\n').length;
  for (const m of ohne.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/gi)) f.push({ regel: 'Q-IMPORT', key: `${rel}|${m[1]}`, text: `${rel}:${zeile(m.index)} @import ${m[1]} — lädt erst nach dieser Datei; besser als eigener <link> im <head>` });
  for (const m of ohne.matchAll(/@font-face\s*\{([^}]*)\}/gi)) {
    if (!/font-display\s*:/i.test(m[1])) { const fam = (/font-family\s*:\s*["']?([^"';]+)/i.exec(m[1]) || [])[1] || '?'; f.push({ regel: 'Q-FONT', key: `${rel}|${fam.trim()}`, text: `${rel}:${zeile(m.index)} @font-face „${fam.trim()}“ ohne font-display (swap oder optional)` }); }
  }
  return f;
}

export function pruefeJs(rel, js) {
  const f = [];
  const ohne = js.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"\\])\/\/[^\n]*/g, (m, a) => a + ' '.repeat(m.length - a.length));
  const zeile = (idx) => ohne.slice(0, idx).split('\n').length;
  // createElement('link') und in der Nähe (8 Zeilen) rel = 'stylesheet' -> Laufzeit-Stylesheet
  for (const m of ohne.matchAll(/createElement\(\s*["']link["']\s*\)/g)) {
    const fenster = ohne.slice(m.index, m.index + 600);
    if (/rel\s*=\s*["']stylesheet["']|setAttribute\(\s*["']rel["']\s*,\s*["']stylesheet["']/.test(fenster)) {
      const href = (/href\s*=\s*([^;\n]+)/.exec(fenster) || [])[1] || '?';
      f.push({ regel: 'Q-JS-CSS', key: `${rel}|${href.trim().slice(0, 60)}`, text: `${rel}:${zeile(m.index)} hängt zur Laufzeit ein Stylesheet ein (${href.trim().slice(0, 60)}) — blockiert das Zeichnen nicht` });
    }
  }
  for (const m of ohne.matchAll(/(insertAdjacentHTML|innerHTML\s*\+?=|document\.write)\s*\(?[^;]{0,200}<link[^>]*stylesheet/g)) {
    f.push({ regel: 'Q-JS-CSS', key: `${rel}|html-link`, text: `${rel}:${zeile(m.index)} schreibt ein <link rel=stylesheet> per HTML-Text zur Laufzeit` });
  }
  return f;
}

function quelltext() {
  const funde = [];
  for (const rel of walk(ROOT)) {
    const ext = path.extname(rel).toLowerCase();
    if (!['.html', '.htm', '.css', '.js', '.mjs'].includes(ext)) continue;
    if (/\.min\.(js|css)$|(^|\/)vendor\//.test(rel)) continue;
    let t; try { t = readFileSync(path.join(ROOT, rel), 'utf8'); } catch { continue; }
    if (ext === '.html' || ext === '.htm') funde.push(...pruefeHtml(rel, t), ...pruefePaare(rel, t));
    else if (ext === '.css') funde.push(...pruefeCss(rel, t));
    else funde.push(...pruefeJs(rel, t));
  }
  return funde;
}

// Q-PAAR: Pfade relativ zur Seite auflösen und mit dem Pfad ab Projekt-Root vergleichen.
const abRoot = (rel, ref) => path.posix.normalize(path.posix.join(path.posix.dirname(rel), ref.split(/[?#]/)[0])).replace(/^\.\//, '');
export function pruefePaare(rel, html, paare = KONF.paare || [], begleiter = KONF.begleiter || []) {
  const f = []; const ohneK = html.replace(/<!--[\s\S]*?-->/g, '');
  if (/<meta[^>]+http-equiv\s*=\s*["']refresh/i.test(ohneK)) return f; // Weiterleitung: zeigt nichts
  const head = ohneK.slice(0, Math.max(0, ohneK.search(/<\/head>/i)));
  const skripte = new Set([...ohneK.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => abRoot(rel, m[1])));
  const links = new Set([...head.matchAll(STYLESHEET_LINK)].map((m) => (/href\s*=\s*["']([^"']+)/i.exec(m[0]) || [])[1]).filter(Boolean).map((h) => abRoot(rel, h)));
  const fehlt = [];
  for (const p of paare) {
    if (!skripte.has(p.skript)) continue;
    for (const c of p.css) if (!links.has(c) && !fehlt.includes(c)) { fehlt.push(c); f.push({ regel: 'Q-PAAR', key: `${rel}|${c}`, css: c, text: `${rel}: lädt ${p.skript}, aber ${c} steht nicht im <head> — Oberfläche erscheint kurz ungestylt` }); }
  }
  for (const b of begleiter) {
    if (b.ohne && new RegExp(b.ohne).test(rel)) continue;
    const ausl = (b.wenn || []).find((w) => skripte.has(w));
    if (ausl && !skripte.has(b.dann)) f.push({ regel: 'Q-BEGLEITER', key: `${rel}|${b.dann}`, text: `${rel}: lädt ${ausl}, aber nicht ${b.dann}${b._grund ? ' (' + b._grund + ')' : ''}` });
  }
  return f;
}
function reparieren(funde) {
  const jeSeite = new Map();
  for (const f of funde.filter((x) => x.regel === 'Q-PAAR')) { const rel = f.key.split('|')[0]; if (!jeSeite.has(rel)) jeSeite.set(rel, []); jeSeite.get(rel).push(f.css); }
  const schreiben = has('--schreiben'); let n = 0;
  for (const [rel, cssListe] of jeSeite) {
    const abs = path.join(ROOT, rel); const t = readFileSync(abs, 'utf8'); const nl = t.includes('\r\n') ? '\r\n' : '\n';
    const m = /([ \t]*)<\/head>/i.exec(t); if (!m) { console.log(`  ${rel}: kein </head>, übersprungen`); continue; }
    const einzug = (/\n([ \t]*)<link\b[^>]*stylesheet[^>]*>\s*\n?[ \t]*<\/head>/i.exec(t) || [])[1] ?? (m[1] + '  ');
    const tiefe = rel.split('/').length - 1;
    const zeilen = cssListe.map((c) => `${einzug}<link rel="stylesheet" href="${'../'.repeat(tiefe)}${c}">`);
    console.log(`  ${rel}: + ${cssListe.join(', ')}`); n += cssListe.length;
    if (schreiben) writeFileSync(abs, t.slice(0, m.index) + zeilen.join(nl) + nl + t.slice(m.index));
  }
  console.log(`fouc-wache --reparieren: ${n} <link> in ${jeSeite.size} Seiten ${schreiben ? 'eingetragen' : '(Trockenlauf; mit --schreiben eintragen)'}`);
  process.exit(0);
}

// ---------------------------------------------------------------- Browser
const launch = () => launchBrowser('fouc-wache');

// Läuft vor jedem Seiten-Skript. Sammelt in window.__fouc: spät eintreffende Stylesheets, die sichtbare Elemente treffen,
// <style>-Blöcke nach dem ersten Bild, Layout-Verschiebungen, Klassenwechsel an html/body nach dem ersten Bild.
const SONDE = `(() => {
  const F = window.__fouc = { css: [], style: [], shifts: [], klassen: [], fcp: null };
  const sieht = (el) => !el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const now = () => performance.now();
  // B-ROH: in jedem Bild (requestAnimationFrame läuft vor dem Zeichnen) große sichtbare Elemente merken; am Ende melden,
  // welche davon nicht mehr im Dokument hängen. Nur die äußersten (deren Eltern noch hängen) zählen.
  // Nur was im HTML-Quelltext stand (beim DOMContentLoaded da, vor den Handlern der Seite): ein Skript, das seine eigenen
  // Blätter neu baut, tauscht im selben Bild aus und ist keine Rohfassung.
  const gesehen = new Map(); let ausHtml = null;
  document.addEventListener('DOMContentLoaded', () => { ausHtml = new WeakSet(document.querySelectorAll('*')); }, { once: true, capture: true });
  const scan = () => { if (!document.body) return; const vf = innerWidth * innerHeight;
    for (const el of document.body.querySelectorAll('*')) { if (gesehen.has(el) || el.closest('[data-fouc-platzhalter]')) continue;
      const r = el.getBoundingClientRect(); if (r.width * r.height < vf * 0.05 || r.bottom < 0 || r.top > innerHeight) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
      gesehen.set(el, { t: Math.round(now()), a: Math.round(r.width * r.height / vf * 100) }); } };
  // B-WANDERT: Lage jedes sichtbaren Hauptteils beim ersten Sehen merken, danach in jedem Bild vergleichen.
  // Dokument-Koordinaten (Scrollen zählt nicht), bei fixed/sticky Fenster-Koordinaten.
  const MARKEN = 'h1,h2,h3,header,nav,main,footer,table,img,button,[role=navigation],.a4-page,body > *';
  const lage = new Map();
  const wander = () => { if (!document.body || !painted()) return; let n = 0;
    for (const el of document.querySelectorAll(MARKEN)) { if (++n > 300) break;
      if (el.closest('[data-fouc-platzhalter]')) continue;
      const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
      const a = lage.get(el);
      if (!a && (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth)) continue;
      if (!sieht(el)) continue;
      const pos = getComputedStyle(el).position; const fest = pos === 'fixed' || pos === 'sticky';
      const x = r.left + (fest ? 0 : scrollX), y = r.top + (fest ? 0 : scrollY);
      if (!a) { lage.set(el, { x, y, t: Math.round(now()), max: 0 }); continue; }
      const d = Math.max(Math.abs(x - a.x), Math.abs(y - a.y));
      if (d > a.max) { a.max = Math.round(d); a.dx = Math.round(x - a.x); a.dy = Math.round(y - a.y); a.tw = Math.round(now()); } } };
  // Nur das äußerste wandernde Teil nennen (Titel im Kopf rückt mit dem Kopf).
  window.__foucWandert = () => { const w = [...lage].filter(([, v]) => v.max >= 3);
    return w.filter(([el, v]) => !w.some(([o, u]) => o !== el && o.contains(el) && u.dx === v.dx && u.dy === v.dy))
      .map(([el, v]) => ({ el: desc(el), max: v.max, dx: v.dx, dy: v.dy, t: v.t, tw: v.tw })).sort((x, y) => y.max - x.max); };
  const tick = () => { scan(); wander(); if (now() < 10000) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  window.__foucRoh = () => [...gesehen].filter(([el]) => !el.isConnected && ausHtml && ausHtml.has(el) && (!el.parentElement || el.parentElement.isConnected || !gesehen.has(el.parentElement)))
    .map(([el, v]) => ({ el: desc(el), ...v })).sort((x, y) => y.a - x.a);
  const painted = () => { if (F.fcp == null) { const e = performance.getEntriesByName('first-contentful-paint')[0]; if (e) F.fcp = e.startTime; } return F.fcp != null; };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') F.fcp = e.startTime; }).observe({ type: 'paint', buffered: true }); } catch (e) {}
  const desc = (el) => { if (!el || !el.tagName) return '?'; let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; const c = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).filter(Boolean).slice(0, 3) : []; if (c.length) s += '.' + c.join('.'); return s; };
  const sichtbar = (el) => { if (!el.getClientRects().length) return false; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.opacity !== '0'; };
  // Welche sichtbaren (im ersten Bildschirm) Elemente trifft dieses Blatt? Pseudo-Zustände (:hover, ::before …) werden
  // abgestreift: ihr Ziel-Element ist trotzdem betroffen. Medien-Regeln nur, wenn sie gerade gelten.
  const treffer = (sheet) => {
    const out = new Set(); const bsp = [];
    const geh = (rules) => { for (const r of rules) {
      if (r.cssRules && r.media) { if (r.media.mediaText && !matchMedia(r.media.mediaText).matches) continue; geh(r.cssRules); continue; }
      if (r.cssRules && !r.selectorText) { geh(r.cssRules); continue; }
      if (!r.selectorText || !r.style || !r.style.length) continue;
      if ([...r.style].every((prop) => prop.startsWith('--'))) continue; // nur Variablen: allein nichts Sichtbares
      const sel = r.selectorText.replace(/::?(hover|focus|focus-visible|focus-within|active|visited|before|after|placeholder|selection|marker|first-letter|first-line|-webkit-[a-z-]+|-moz-[a-z-]+)(\\([^)]*\\))?/g, '');
      let els; try { els = document.querySelectorAll(sel.trim() || '*'); } catch (e) { continue; }
      let n0 = out.size; for (const el of els) if (!out.has(el) && sichtbar(el)) out.add(el);
      if (out.size > n0 && bsp.length < 3) bsp.push(r.selectorText.slice(0, 60));
    } };
    try { geh(sheet.cssRules); } catch (e) { return null; } // fremde Herkunft: nicht lesbar
    return { n: out.size, bsp, els: [...out].slice(0, 3).map(desc) };
  };
  const skriptLinks = new WeakSet();
  const mo = new MutationObserver((recs) => { for (const r of recs) {
    if (r.type === 'attributes') { if (painted() && (r.target === document.documentElement || r.target === document.body)) {
      const alt = new Set((r.oldValue || '').split(/\\s+/).filter(Boolean)); const neu = (r.target.className || '').split(/\\s+/).filter(Boolean);
      const dazu = neu.filter((c) => !alt.has(c)); const weg = [...alt].filter((c) => !neu.includes(c));
      if (dazu.length || weg.length) F.klassen.push({ el: r.target.tagName.toLowerCase(), t: Math.round(now()), dazu, weg });
    } continue; }
    for (const n of r.addedNodes) {
      if (n.nodeName === 'LINK' && document.readyState !== 'loading') skriptLinks.add(n);
      if (n.nodeName === 'STYLE' && painted()) {
        const st = n; queueMicrotask(() => { if (!st.sheet) return; const t = treffer(st.sheet); if (t && t.n) F.style.push({ id: st.id || '', t: Math.round(now()), fcp: Math.round(F.fcp), ...t, text: st.textContent.trim().slice(0, 50) }); });
      }
    }
  } });
  mo.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  // Ein <link> blockiert das Zeichnen nur, wenn der Parser ihn im <head> findet. Skript-Links und Links im <body> nicht.
  document.addEventListener('load', (e) => {
    const l = e.target; if (!l || l.nodeName !== 'LINK' || !/stylesheet/i.test(l.rel) || !l.sheet) return;
    const entry = performance.getEntriesByName(l.href).slice(-1)[0];
    const status = entry && entry.renderBlockingStatus;
    const spaet = skriptLinks.has(l) || status === 'non-blocking' || (l.closest && l.closest('body'));
    if (!spaet) return;
    const t = treffer(l.sheet); if (t && t.n) F.css.push({ href: l.getAttribute('href'), t: Math.round(now()), fcp: F.fcp == null ? null : Math.round(F.fcp), status: status || '?', skript: skriptLinks.has(l), ...t });
  }, true);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue;
    // Quellen: nur Sichtbare zählen. <html>/<body> als Quelle heißt „die ganze Seite rückte“ (Chrome nennt dann den Rumpf,
    // nicht die Kinder): ob dabei etwas zu sehen war, entscheidet die Auswertung mit B-WANDERT (rumpf: true).
    const src = (e.sources || []).filter((s) => s.node).map((s) => s.node.nodeType === 1 ? s.node : s.node.parentElement).filter(Boolean);
    const rumpf = src.filter((el) => el === document.body || el === document.documentElement);
    const echt = src.filter((el) => !rumpf.includes(el) && sieht(el));
    if (src.length && !echt.length && !rumpf.length) continue; // nur Unsichtbares rückte
    F.shifts.push({ v: e.value, t: Math.round(e.startTime), rumpf: !echt.length && rumpf.length > 0, q: (echt.length ? echt : rumpf).slice(0, 3).map(desc) }); } }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}
})();`;

async function browser(pages, root = ROOT) {
  const server = await serve(root);
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const latenz = Number(opt('--latenz') || 80); const timeout = Number(opt('--timeout') || 15000);
  const funde = []; const roh = {};
  try {
    for (const rel of pages) {
      const { targetId } = await b.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
      let loaded = false;
      const l = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') loaded = true; };
      b.listeners.add(l);
      try {
        for (const d of ['Page.enable', 'Network.enable']) await b.send(d, {}, sessionId);
        await b.send('Network.emulateNetworkConditions', { offline: false, latency: latenz, downloadThroughput: -1, uploadThroughput: -1 }, sessionId);
        await b.send('Network.setCacheDisabled', { cacheDisabled: true }, sessionId);
        await b.send('Page.addScriptToEvaluateOnNewDocument', { source: SONDE }, sessionId);
        await b.send('Page.navigate', { url: base + '/' + rel.split('/').map(encodeURIComponent).join('/') }, sessionId);
        const t0 = Date.now(); while (!loaded && Date.now() - t0 < timeout) await new Promise((r) => setTimeout(r, 50));
        await new Promise((r) => setTimeout(r, 1500 + latenz * 4)); // Nachlader (fetch -> Zustand, späte Module)
        const r = await b.send('Runtime.evaluate', { expression: 'JSON.stringify(window.__fouc ? Object.assign(window.__fouc, { roh: window.__foucRoh(), wandert: window.__foucWandert() }) : null)', returnByValue: true }, sessionId);
        const F = JSON.parse(r.result.value || 'null');
        if (!F) { funde.push({ regel: 'B-FEHLT', key: rel, text: `${rel}: Sonde lief nicht (Seite leitet um oder lädt nicht)` }); continue; }
        roh[rel] = F;
        for (const c of F.css) funde.push({ regel: 'B-SPAET-CSS', key: `${rel}|${String(c.href).replace(/[?#].*$/, '')}`,
          text: `${rel}: ${c.href} kam erst nach ${c.t} ms (${c.skript ? 'per Skript eingefügt' : 'nicht blockierend'}${c.fcp != null ? ', erstes Bild ' + c.fcp + ' ms' : ''}) und trifft ${c.n} sichtbare Elemente, z. B. ${c.els.join(', ')} (Regel ${c.bsp.join(' | ')})` });
        for (const s of F.style) funde.push({ regel: 'B-SPAET-STYLE', key: `${rel}|${s.id || s.text.slice(0, 30)}`,
          text: `${rel}: <style${s.id ? ' id=' + s.id : ''}> kam nach dem ersten Bild (${s.t} ms > ${s.fcp} ms) und trifft ${s.n} sichtbare Elemente, z. B. ${s.els.join(', ')}` });
        // Ruck nur des Rumpfs zählt nur, wenn B-WANDERT sichtbare Teile wandern sah (sonst war alles verborgen).
        const sahWandern = (F.wandert || []).some((x) => x.max >= 3);
        const cls = F.shifts.filter((s) => !s.rumpf || sahWandern).reduce((a, s) => a + s.v, 0);
        if (cls > 0.01) {
          const q = [...new Set(F.shifts.flatMap((s) => s.q))].slice(0, 4).join(', ');
          funde.push({ regel: cls >= 0.1 ? 'B-SPRUNG' : 'B-SPRUNG-W', key: rel, text: `${rel}: Layout springt beim Laden, CLS ${cls.toFixed(3)} in ${F.shifts.length} Schritten (Quelle: ${q || '?'})` });
        }
        if (F.wandert && F.wandert.length) { const gross = F.wandert.filter((x) => x.max >= 8);
          funde.push({ regel: gross.length ? 'B-WANDERT' : 'B-WANDERT-W', key: rel, text: `${rel}: sichtbare Teile wandern beim Laden: ${F.wandert.slice(0, 3).map((x) => `${x.el} ${x.max} px (${x.dx},${x.dy}) nach ${x.tw} ms, zu sehen ab ${x.t} ms`).join('; ')}` }); }
        if (F.roh && F.roh.length) funde.push({ regel: 'B-ROH', key: rel, text: `${rel}: ${F.roh.length} große Elemente waren schon zu sehen und wurden dann entfernt (Rohfassung sichtbar), z. B. ${F.roh.slice(0, 3).map((x) => x.el + ' ' + x.a + ' % @' + x.t + 'ms').join(', ')}` });
        const k = F.klassen.filter((x) => x.dazu.length || x.weg.length);
        if (k.length) funde.push({ regel: 'B-ZUSTAND', key: rel, text: `${rel}: Klassen an <html>/<body> wechseln nach dem ersten Bild: ${k.slice(0, 3).map((x) => x.el + ' +' + x.dazu.join(' +') + (x.weg.length ? ' −' + x.weg.join(' −') : '') + ' @' + x.t + 'ms').join('; ')}` });
      } catch (e) {
        funde.push({ regel: 'B-FEHLT', key: rel, text: `${rel}: ${e.message}` });
      } finally {
        b.listeners.delete(l);
        try { await b.send('Target.closeTarget', { targetId }); } catch { /* zu */ }
      }
      process.stderr.write('.');
    }
  } finally { process.stderr.write('\n'); await b.close(); server.close(); }
  return { funde, roh };
}

// ---------------------------------------------------------------- Auswertung
const WARN = new Set(['Q-JS-CSS', 'Q-IMPORT', 'Q-FONT', 'B-SPRUNG-W', 'B-WANDERT-W', 'B-ZUSTAND']);
function auswerten(funde) { auswertenGemeinsam({ name: 'fouc-wache', root: ROOT, funde, warn: WARN, args }); }

// ---------------------------------------------------------------- Selbstprobe
async function rot() {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'fouc-rot-'));
  const w = (n, t) => writeFileSync(path.join(tmp, n), t);
  // schlecht.html: Knopf sofort da, CSS per Skript; <style> nach dem ersten Bild; Klasse nach dem Bild; Sprung.
  w('knopf.css', '.knopf{background:#c00;color:#fff;padding:12px 20px;border-radius:8px}');
  w('schlecht.html', '<!DOCTYPE html><html><head><meta charset="utf-8"><title>x</title></head><body><p>Hallo</p><button class="knopf">Los</button>'
    + '<div id="platz"></div><div id="roh" style="height:400px;background:#eee">Rohfassung</div><link rel="stylesheet" href="spaet.css">'
    + '<script>var l=document.createElement("link");l.rel="stylesheet";l.href="knopf.css";document.head.appendChild(l);'
    + 'setTimeout(function(){var s=document.createElement("style");s.textContent="p{color:red}";document.head.appendChild(s);'
    + 'document.body.classList.add("dunkel");document.getElementById("roh").remove();var d=document.createElement("div");d.style.height="300px";document.body.insertBefore(d,document.body.firstChild);},300);</script></body></html>');
  w('spaet.css', 'p{font-size:20px}');
  w('gut.html', '<!DOCTYPE html><html class="dunkel"><head><meta charset="utf-8"><title>x</title><link rel="stylesheet" href="knopf.css"></head><body><p>Hallo</p><button class="knopf">Los</button></body></html>');
  // wandert.html: Titel sichtbar, nach 400 ms rückt die Seite 100 px (Seitenleiste kommt spät) -> B-WANDERT.
  // bereit.html: derselbe Ruck, aber alles unter der Leiste bis „fertig“ (600 ms) verborgen -> still (WEB §39 Nr. 9).
  const ruck = '<script>setTimeout(function(){document.body.style.marginLeft="100px"},400);</script>';
  w('wandert.html', '<!DOCTYPE html><html><head><meta charset="utf-8"><title>x</title></head><body><h1>Titel</h1><table><tr><td>Zelle</td></tr></table>' + ruck + '</body></html>');
  w('bereit.html', '<!DOCTYPE html><html><head><meta charset="utf-8"><title>x</title><style>html:not(.fertig) body>*{visibility:hidden;opacity:0}</style></head><body><h1>Titel</h1><table><tr><td>Zelle</td></tr></table>' + ruck
    + '<script>setTimeout(function(){document.documentElement.classList.add("fertig")},600);</script></body></html>');
  w('a.css', '@import url("knopf.css");\n@font-face{font-family:X;src:url(x.woff2)}');
  const fehler = [];
  const q = [...pruefeHtml('schlecht.html', readFileSync(path.join(tmp, 'schlecht.html'), 'utf8')),
    ...pruefeCss('a.css', readFileSync(path.join(tmp, 'a.css'), 'utf8')),
    ...pruefeJs('x.js', 'var l = document.createElement("link");\nl.rel = "stylesheet"; l.href = "y.css";')];
  const paar = [{ skript: 'js/m.js', css: ['css/m.css'] }];
  if (!pruefePaare('sub/a.html', '<html><head></head><body><script src="../js/m.js"></script></body></html>', paar).length) fehler.push('Q-PAAR feuert nicht');
  if (pruefePaare('sub/a.html', '<html><head><link rel="stylesheet" href="../css/m.css"></head><body><script src="../js/m.js"></script></body></html>', paar).length) fehler.push('Q-PAAR meldet ein erfülltes Paar');
  const beg = [{ wenn: ['js/dock.js'], dann: 'js/bereit.js', ohne: '^editor' }];
  if (!pruefePaare('a.html', '<html><head></head><body><script src="js/dock.js"></script></body></html>', [], beg).some((x) => x.regel === 'Q-BEGLEITER')) fehler.push('Q-BEGLEITER feuert nicht');
  if (pruefePaare('a.html', '<html><head></head><body><script src="js/dock.js"></script><script src="js/bereit.js"></script></body></html>', [], beg).length) fehler.push('Q-BEGLEITER meldet einen erfüllten Begleiter');
  if (pruefePaare('editor-x.html', '<html><head></head><body><script src="js/dock.js"></script></body></html>', [], beg).length) fehler.push('Q-BEGLEITER beachtet „ohne“ nicht');
  for (const r of ['Q-BODY-CSS', 'Q-IMPORT', 'Q-FONT', 'Q-JS-CSS']) if (!q.some((f) => f.regel === r)) fehler.push(r + ' feuert nicht');
  if (pruefeHtml('gut.html', readFileSync(path.join(tmp, 'gut.html'), 'utf8')).length) fehler.push('gut.html meldet Quelltext-Funde');
  const { funde } = await browser(['schlecht.html', 'gut.html', 'wandert.html', 'bereit.html'], tmp);
  if (!funde.some((f) => f.regel === 'B-WANDERT' && f.key === 'wandert.html')) fehler.push('B-WANDERT feuert nicht');
  const bereitF = funde.filter((f) => f.key === 'bereit.html' && /^B-(WANDERT|SPRUNG)/.test(f.regel));
  if (bereitF.length) fehler.push('bereit.html (verborgen bis fertig) meldet: ' + bereitF.map((f) => f.regel).join(', '));
  for (const r of ['B-SPAET-CSS', 'B-SPAET-STYLE', 'B-ZUSTAND', 'B-ROH']) if (!funde.some((f) => f.regel === r && f.key.startsWith('schlecht'))) fehler.push(r + ' feuert nicht');
  if (!funde.some((f) => /^B-SPRUNG/.test(f.regel) && f.key === 'schlecht.html')) fehler.push('B-SPRUNG feuert nicht' + (has('--laut') ? ' ' + JSON.stringify(funde.filter((f) => f.key.startsWith('schlecht'))) : ''));
  const gutF = funde.filter((f) => f.key.startsWith('gut'));
  if (gutF.length) fehler.push('gut.html meldet: ' + gutF.map((f) => f.regel).join(', '));
  rmSync(tmp, { recursive: true, force: true });
  console.log(fehler.length ? 'fouc-wache --rot: FEHLER\n  ' + fehler.join('\n  ') : 'fouc-wache --rot: ok (jede Regel feuert am schlechten Beispiel, das gute bleibt still)');
  process.exit(fehler.length ? 1 : 0);
}
// ---------------------------------------------------------------- Start
if (has('--rot')) { await rot(); } else {
  if (!existsSync(ROOT)) { console.log('fouc-wache: Ordner fehlt: ' + ROOT); process.exit(2); }
  const funde = quelltext();
  if (has('--reparieren')) reparieren(funde);
  if (has('--browser')) {
    let pages = opt('--seiten') ? opt('--seiten').split(',') : walk(ROOT).filter((r) => /\.html?$/i.test(r));
    if (opt('--muster')) pages = pages.filter((p) => new RegExp(opt('--muster')).test(p));
    pages = pages.filter((p) => !/<meta[^>]+http-equiv\s*=\s*["']refresh/i.test(readFileSync(path.join(ROOT, p), 'utf8')));
    process.stderr.write(`fouc-wache: ${pages.length} Seiten im Browser `);
    const { funde: bf } = await browser(pages);
    funde.push(...bf);
  }
  auswerten(funde);
}
