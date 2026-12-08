// seite.mjs — baut die Lern-Seite „Fehlerkatalog“ (eine HTML-Datei ohne fremde Teile) aus Modulen und Werkzeugen.
// Aufrufer: bin/audit-profil.mjs --seite <datei>. Enthält nur den allgemeinen Katalog, nie Angaben aus einem Projekt (öffentlich).
// Stile liegen in einer eigenen Datei daneben (<name>.css), weil der Hub nur eigene Stil-Dateien erlaubt (CSP style-src 'self').
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function karte(e) {
    const zeile = (titel, text) => `<dt>${titel}</dt><dd>${esc(text)}</dd>`;
    return `<details class="karte" id="${e.id}" data-schwere="${e.schwere}"><summary><span class="name">${esc(e.name)}</span><span class="en" lang="en">${esc(e.en)}</span>`
        + `<span class="schwere s-${e.schwere.toLowerCase()}">${e.schwere}</span></summary><p class="was">${esc(e.was)}</p><dl>${zeile('Beispiel', e.beispiel)}${zeile('So erkennst du es', e.erkennen)}`
        + `${zeile('So vermeidest du es', e.vermeiden)}${zeile('So prüfst du es', e.pruefen)}</dl><p class="id">${e.id}</p></details>`;
}

export function seite(module, werkzeuge) {
    const zahl = module.reduce((n, m) => n + m.eintraege.length, 0);
    const gruppe = (titel, liste) => `<p class="nav-titel">${titel}</p>${liste.map((m) => `<a href="#m-${m.id}">${esc(m.name)}</a>`).join('')}`;
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Fehlerkatalog: ${zahl} Fehlerquellen in Programmen</title>
<link rel="stylesheet" href="fehlerkatalog.css">
</head>
<body>
<!-- Erzeugt aus CLAUDE_CODE_GUIDELINES/universal/audit (node bin/audit-profil.mjs --seite …). Nicht von Hand ändern. -->
<header>
<h1>Fehlerkatalog</h1>
<p>${zahl} typische Fehlerquellen in Programmen, mit Fachnamen, Beispiel und Prüfung. Tippe eine Zeile an, um sie aufzuklappen.</p>
<div class="suche"><label for="q">Suchen</label><input id="q" type="search" placeholder="z. B. Race Condition, doppelt, veraltet" autocomplete="off">
<label for="s">Schwere</label><select id="s"><option value="">alle</option><option>HOCH</option><option>MITTEL</option><option>NIEDRIG</option></select>
<button type="button" id="auf">Alle aufklappen</button></div>
<p id="treffer" role="status"></p>
</header>
<div class="spalten">
<nav aria-label="Module">${gruppe('Gilt für jedes Programm', module.filter((m) => m.immer))}${gruppe('Gilt je nach Programm', module.filter((m) => !m.immer))}<p class="nav-titel">Hilfsmittel</p><a href="#werkzeuge">Werkzeuge</a></nav>
<main>
${module.map((m) => `<section id="m-${m.id}"><h2>${esc(m.name)} <span class="en" lang="en">${esc(m.en)}</span></h2><p class="kern">${esc(m.kern)}</p>${m.eintraege.map(karte).join('')}</section>`).join('\n')}
<section id="werkzeuge" data-fest><h2>Werkzeuge</h2><p class="kern">Ein Treffer ist ein Verdacht. Kein Treffer beweist nichts.</p>
<div class="tabelle"><table><thead><tr><th>Werkzeug</th><th>Was es macht</th><th>Findet</th><th>Findet nicht</th></tr></thead><tbody>
${werkzeuge.map((w) => `<tr><th scope="row">${esc(w.name)}</th><td>${esc(w.was)}</td><td>${esc(w.findet)}</td><td>${esc(w.findetNicht)}</td></tr>`).join('\n')}
</tbody></table></div></section>
</main>
</div>
<script>
(function () {
    var q = document.getElementById('q'), s = document.getElementById('s'), auf = document.getElementById('auf'), out = document.getElementById('treffer');
    var karten = Array.prototype.slice.call(document.querySelectorAll('.karte'));
    var texte = karten.map(function (k) { return k.textContent.toLowerCase(); });
    function filtern() {
        var worte = q.value.toLowerCase().split(/\\s+/).filter(Boolean), n = 0;
        karten.forEach(function (k, i) {
            var da = (!s.value || k.dataset.schwere === s.value) && worte.every(function (w) { return texte[i].indexOf(w) >= 0; });
            k.hidden = !da; if (da) n++;
        });
        document.querySelectorAll('main section:not([data-fest])').forEach(function (x) { x.hidden = !x.querySelector('.karte:not([hidden])'); });
        out.textContent = (worte.length || s.value) ? (n ? n + ' Treffer' : 'Kein Treffer. Versuch ein anderes Wort.') : '';
    }
    q.addEventListener('input', filtern); s.addEventListener('change', filtern);
    auf.addEventListener('click', function () {
        var zu = auf.dataset.offen === '1';
        karten.forEach(function (k) { if (!k.hidden) k.open = !zu; });
        auf.dataset.offen = zu ? '' : '1'; auf.textContent = zu ? 'Alle aufklappen' : 'Alle zuklappen';
    });
    function ziel() { var k = location.hash && document.getElementById(location.hash.slice(1)); if (k && k.classList.contains('karte')) { k.open = true; k.scrollIntoView(); } }
    window.addEventListener('hashchange', ziel); ziel();
})();
</script>
</body>
</html>
`;
}
