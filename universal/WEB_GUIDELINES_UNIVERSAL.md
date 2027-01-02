# WEB_GUIDELINES_UNIVERSAL — verbindliche Standards für ALLE Web-Projekte

> **QUELLE:** `CLAUDE_CODE_GUIDELINES/universal/WEB_GUIDELINES_UNIVERSAL.md` (DIES IST DIE QUELLE)
> **STAND:** 2026-12-16 abends (§39 NEU: kein Flackern beim Laden — CSS vor dem Inhalt, kein Laufzeit-CSS für sichtbare Teile, Zustand vor dem ersten Bild, bin/fouc-wache.mjs); 2026-12-16 (§38 NEU: Fehlermuster werden Prüfungen — fremde Seiten-Datei, globaler CSS-Name, Lader ohne Fehlerfall, Sprungziel unter fester Leiste, Reihenfolge angenommen, Massendaten, Schlüssel und Titel, Commits ohne Hook; code-wache B1/B2/L1); 2026-12-12 (§37 NEU: Verträge zwischen Teilen — 9 Fehlerarten, Ereignis-/Feld-Vertrag, Seiten-Paare, Zuhörer, Konsole sauber, Rollen-Matrix, große Testdaten; §35 Tabelle um V1/V2); 2026-12-01 abends (§35 NEU: eine Quelle je Rolle — Baustein-Register, kein ratender Rückfall, Werte-Rolle im Namen, bin/code-wache.mjs als Hook, Wache und Audit); 2026-12-01 (§34 NEU: Zeitzonen — eine Umrechnung, Anzeige in Profil-Zone, kein fester Rückfall, Prüfliste 16 Fehlerquellen, bin/tz-check.mjs); davor 2026-11-28 (§33 NEU: toter Code — Werkzeug, Kategorien T1–T10, nach dem Löschen erneut suchen, Wache); davor 2026-11-15 (§32 NEU: Speichern im Hintergrund, Löschen fragt, Medien vorladen, nie still kappen); davor 2026-11-11 (§30 NEU: was andere ändern können, erscheint live); davor 2026-11-06 (§10 Lesefolge in der CLAUDE.md statt Startblock, §14 Findbares entfällt, §16 Wortlaut in KERN.md); 2026-11-06 (Regeln aus der Fehler-Auswertung WingsOfFury: §0, §1, §5, §6, §8, §13, §15, §21; Anhang berichtigt); davor 2026-10-30 (§13 + §14: Verweis auf PERFORMANCE_UNIVERSAL.md, Leistungs-Zeilen im Steckbrief); davor 2026-10-29 (§29 NEU: Dialoge sind app-spezifisch, nie generisch); davor 2026-10-28 (§21 Regel 7 NEU: jedes Mockup ist über den Project Hub erreichbar); davor 2026-10-24 (§28 NEU: Auth Guard — Seiten mit Anmeldepflicht sind ohne Anmeldung gesperrt); davor 2026-10-23 (§27 NEU: kein Layout Shift — Layout springt nicht durch kleine Änderungen); davor 2026-10-14 (Memo: Wertschätzung und Umgang); davor 2026-10-11 (§26 NEU: Chat-Nachrichten in Spalten, Häkchen nur wo nötig); davor 2026-10-11 (§25 NEU: Bot-Kontrolle — der Benutzer wird gerufen, nie umgangen); davor 2026-10-09 (§24 NEU: Dialog hochkant im Goldenen Schnitt, nutzt seine Höhe); davor 2026-10-08 (§23 NEU: ein Dialog passt ohne Scrollen auf den Bildschirm); davor 2026-10-06 (§22 NEU: Fehlermeldungen schließt der Benutzer — nie die Zeit); davor 2026-10-05 (§10: Kopf der WEITERMACHEN_PROMPT.txt ist der Startblock); davor 2026-10-04 (§21 NEU: ein Mockup ist Single Source of Truth — es lädt die Bausteine der App); davor 2026-09-29 (§20 NEU: Tooltips sprechen zum Benutzer und verdecken kein offenes Fenster); davor 2026-09-28 (§19 NEU: Kennung jedes Bedienelements; §18 NEU: Quick Buttons); davor 2026-09-27 (§17 NEU: Text-Werkstatt); davor 2026-09-22 (§2: Stufenziffer an mehrstufigen Schaltern); davor 2026-09-05
>
> **Status: VERBINDLICH** für jedes HTML/CSS/JS-Projekt, dessen `CLAUDE.md`
> auf diese Datei zeigt. Abgeleitet aus `JAVA_GUIDELINES_UNIVERSAL.md`
> (GameLoop2, Stand 2026-09-04) durch Übersetzen aller Regeln von Desktop-Java
> nach Web, und aus `GUIDELINES_v2.md` desselben Repos.
>
> **Diese Datei ist projektneutral.** Sie enthält keine Dateinamen und keine
> Funktionsnamen eines einzelnen Projekts, sondern **Rollen** (Token-Quelle,
> Dialog-Basisklasse, Persistenz-Paar …). Jedes Projekt legt in seiner eigenen
> `doc/GUIDELINES.md` einen **Projekt-Steckbrief** (§14) an, der diese Rollen
> mit konkreten Bausteinen besetzt, und ergänzt projektspezifische Paragraphen
> ab §20.
>
> **Zitier-Konvention:** Eine bare Nummer wie „§20" meint das
> **Projekt-Dokument**. Eine Regel aus dieser Datei heißt immer
> **„UNIVERSAL §n"**. Beide haben getrennte Nummernräume.
>
> **Einstieg:** Die `CLAUDE.md` des Projekts nennt ihn. Diese Datei wird abschnittsweise gelesen.

---

## §0 Leitprinzip: unnötige Schritte nicht ausführen

Aus `Prompt_Handling.txt`. **Eine funktionierende Architektur wird NICHT nur
umgebaut, um diesen Regeln zu genügen.**

- Die Regeln gelten verpflichtend für **neuen und berührten** Code.
- Reines Refactoring bestehender, laufender Logik allein zur Regelkonformität
  ist ein „unnötiger Schritt" und wird als solcher markiert und begründet.
- Jede Regel trägt eine Risikoklasse:
  **[A]** großes ROI · **[B]** 100 % sicher · **[C]** größeres Risiko
  (nur mit separater Freigabe + Audit im `doc/`).
- Ein Regelverstoß im Bestand ist eine **dokumentierte Altlast**, kein Auftrag.
  Er wird im `doc/` und in der `WEITERMACHEN_PROMPT.txt` geführt, bis er
  bearbeitet wird.
- **Ein neuer Mechanismus löst den alten ab [A].** Das geschieht in derselben PD, oder
  der Rest steht mit Auslöser in der PD. Sonst laufen zwei Wege für dieselbe Sache
  dauerhaft nebeneinander („Lava Flow“; Belege: zwei Regelwerke und zwei Sprachordner
  in myLangSite, drei Stellen fürs Steigen in WingsOfFury).

**Die drei häufigsten unnötigen Schritte, namentlich [A]:**

1. **Gerüst auf Vorrat.** Eine Basisbaustein-Familie für eine Seite aus drei
   Dialogen ist mehr Gerüst als Programm. Jede Struktur dieser Datei hat einen
   **Auslöser** (§14), und vor dem Auslöser ist ihr Bau der teuerste Weg,
   Regelkonformität vorzutäuschen. Umgekehrt: **was ab der ersten Zeile nichts
   kostet, wird ab der ersten Zeile gemacht** — eine Token-Quelle ab der
   ersten Farbe (§3), die Schichtenregel als Aufrufregel ab Tag eins (§4).
   Nachträglich ist beides [C].
2. **Eine Datei aufteilen, nur weil „Trennung von HTML/CSS/JS" schöner klingt.**
   Wenn das Projekt ausdrücklich als Standalone-Datei gefordert ist, gibt die
   Aufteilung eine funktionierende Auslieferung ohne Server auf. Die **interne**
   Ordnung (Token-Block, Basis-Schicht, Anwendungs-Schicht) leistet dasselbe
   und bleibt jederzeit herauslösbar.
3. **Optimieren ohne Messung** (§13).

**Die Strenge dieser Datei skaliert mit der Lebensdauer des Projekts.** Die
Steckbrief-Zeile „Wegwerf-Werkzeug oder Langläufer" (§14) ist deshalb eine
Pflichtantwort: bei einem Wegwerf-Werkzeug sind §1, §2 und §13 Angebote, bei
einem Langläufer sind sie verbindlich.

---

## §1 Graphify-First (KnowledgeMap)  [A/B]

- Vor einer Suche über mehr als zwei Dateien wird der Graph gefragt, nicht das
  Dateisystem. Der Graph ist das billigere Werkzeug; `grep` über alles ist der
  teuerste Weg zu einer Antwort, die schon gespeichert ist.
- Der **Graphify-Scope** steht im Steckbrief (§14): welche Dateien drin sind
  und welche ausgeschlossen (`doc/`, `node_modules/`, `graphify-out/`,
  Build-Ausgaben, generierte Daten).
- Der Graph ist ein **Messwert mit Datum**, keine Zusage. Knoten-, Kanten- und
  Dateizahl stehen mit Stand-Datum im Steckbrief; die geltenden Zahlen stehen
  in der `WEITERMACHEN_PROMPT.txt`.
- **Nie `graphify update .` bei gefiltertem Scope** — der Befehl ignoriert die
  Filterung und extrahiert alles neu. Bei gefilterten Projekten manuell neu
  bauen, mit Backup in `graphify-out/<DATUM>/`.
- Für ein Projekt aus einer einzigen Datei ist der Graph **kein** Pflichtteil.
  Der Auslöser steht im Steckbrief.

- **Der Graph hat einen Neubau-Auslöser [B].** Im Steckbrief steht, ab wann er als
  veraltet gilt (z. B. ab n geänderten Code-Dateien seit dem Bau). Vor der Nutzung
  wird das geprüft, denn ein alter Graph antwortet so sicher wie ein neuer. Beleg:
  214 geänderte Dateien seit dem Bau, 98 Dateien fehlten (WingsOfFury 2026-11).

---

## §2 Basisbausteine-Pflicht (One Source of Truth für UI)  [A/B]

- **Ab dem ZWEITEN Auftreten**, nicht vorher: jedes wiederkehrende UI-Element
  bekommt genau einen Baustein — Dialog, Formularfeld, Regler, Schalter,
  Farbwähler, Liste, Bestätigungsabfrage.
- Ein neuer Dialog erbt vom vorhandenen Dialog-Baustein. Er baut seine Hülle
  nicht selbst nach. Wer die Hülle nachbaut, verdoppelt Fokusfalle,
  Escape-Behandlung und Backdrop — und repariert später nur eine davon.
- Ein Baustein hat **eine** Datei/Stelle. Zwei Stellen, die dasselbe Element
  bauen, sind ein Bug, auch wenn beide funktionieren.
- **Ein Schalter mit mehr als ZWEI Zuständen zeigt seine Stufe am Knopf.**
  Sobald ein Knopf mehr schaltet als An/Aus — drei Rasterstufen, vier
  Leistenstufen, drei Größen —, trägt er eine **kleine Ziffer in seiner
  Ecke** (Stufe 1, 2, 3 …; die Aus-Stufe bleibt leer). Grund: An/Aus liest
  man am gedrückten Zustand ab, eine von drei Stufen nicht. Ohne die Ziffer
  muss der Nutzer den Knopf durchklicken, um zu sehen, wo er steht — und
  verliert dabei genau die Einstellung, die er prüfen wollte. Die Ziffer ist
  **ein Baustein** (eine Stelle, die sie anhängt und nachzieht), kein
  handgesetztes Element je Knopf. Bestellt vom User am 2026-09-22 am Beispiel
  des Raster-Knopfes.
- **Trennung teuer/billig:** Ein Bedienelement mit laufender Eingabe
  (Regler, Textfeld) trennt „während der Eingabe" von „nach der Eingabe".
  Billige Änderungen laufen während der Eingabe, teure erst danach. Ein Zug am
  Regler darf keine Texturen, keine Netzwerkabfrage und keinen Neuaufbau
  auslösen.

---

## §3 Ein StyleGuide, eine Token-Quelle  [A / Erstbereinigung C]

- **Genau eine** Datei/ein Block definiert Farben, Abstände, Radien, Schrift-
  größen und Zeiten als CSS-Custom-Properties. Alles andere liest sie.
- **Kein Literal im Regelwerk.** Keine Hex-Farbe, kein `px`-Abstand außerhalb
  der Token-Quelle. Ausnahme sind Werte, die geometrisch aus dem Inhalt
  folgen (`1px` Trennlinie, `50%` Radius) — die tragen keinen Stil.
- **Kein Inline-Style aus dem Code**, außer für Werte, die sich zur Laufzeit
  aus Daten ergeben (Position, gewählte Farbe, Fortschritt).
- Die Kaskade wird im Steckbrief benannt: welche Datei welche überschreibt.
  Eine Token-Datei, die von einer anderen überschrieben wird, ist keine Quelle.

---

## §4 Schichten-Trennung (Abhängigkeitsregel zuerst, Datei-Split später)  [A / Split C]

Drei Schichten, und die Abhängigkeit läuft nur in eine Richtung:

1. **Daten & reine Funktionen** — Modell, Prüfung, Umrechnung. Kennt kein DOM,
   kein Fenster, keine Bibliothek der Anwendungsschicht.
2. **Basis-Schicht** — Bausteine, Dialoge, Fehlerausgabe, Übersetzung,
   Hilfsfunktionen. Kennt das DOM, aber nicht die Fachlogik.
3. **Anwendungs-Schicht** — die eigentliche Anwendung. Kennt beide.

- Die Regel gilt **ab Tag eins als Aufrufregel**, auch wenn alles in einer
  Datei liegt. Ein physischer Split ist [C] und braucht einen eigenen Grund.
- Ein Aufruf **von unten nach oben** ist der Verstoß, der wehtut: eine reine
  Funktion, die einen Dialog öffnet, ist nicht mehr prüfbar.
- **Prüfbarkeit ist der Lackmustest:** Was in Schicht 1 liegt, muss ohne
  Browser laufen. Wenn das nicht geht, liegt es falsch.

---

## §5 God-Dateien: nichts Neues hineinlegen  [A-Regel / Extraktion C]

- Eine Datei oder Funktion, die alles kann, wird **im `doc/` benannt**.
- Die Regel ist: **nichts Neues hineinlegen.** Neues kommt daneben.
- Die Extraktion des Bestands ist [C] und braucht eine eigene Aufgabe mit
  Freigabe. Sie passiert nicht nebenbei.

- **Doppelter Code [A/B]:** Ab der **dritten** Kopie derselben Funktion wird ein
  Baustein daraus, auch außerhalb der Oberfläche. Bei Geld, Zeit oder einer anderen
  Fachregel schon ab der **zweiten**: Dort kostet jede abweichende Kopie echte Werte
  (Beleg: fünf `convertTimeToUTC` in myLangSite). Gesucht wird beim Code-Audit.

---

## §6 Persistenz-Format-Standard  [A/B]

- Jeder gespeicherte Datensatz hat einen **versionierten Schlüssel**
  (`<projekt>.<sache>.v<N>`). Ein Format-Bruch erhöht die Zahl; er
  überschreibt nicht still den alten Schlüssel.
- **Beim Laden wird jeder Wert geprüft und in seinen erlaubten Bereich
  gezogen** („sanitize"), nicht beim Speichern vertraut. Gespeicherte Daten
  sind fremde Daten: sie können von Hand geändert, von einer alten Fassung
  geschrieben oder halb geschrieben sein.
- **Lesen und Schreiben sind ein Paar** und stehen nebeneinander. Ein Feld,
  das geschrieben, aber nicht gelesen wird, ist tot; umgekehrt ist es ein Bug.
- **Nie ungefragt löschen.** „Alles zurücksetzen" nennt namentlich, welche
  Schlüssel es verwirft — in Worten des Benutzers („Maßsatz",
  „Einstellungen"); der technische Schlüsselname erscheint nur mit dem
  Schalter der Kennungen (§19, §20).
- Jeder Zugriff auf `localStorage`/`sessionStorage` ist gekapselt und fängt
  Fehler ab. In einem privaten Fenster oder bei blockierten Seitendaten wirft
  schon der Zugriff.

- **Abgeleitetes wird berechnet, nicht mitgeführt [A].** Was aus anderen Daten folgt
  (Lage, Zugehörigkeit, Summe, Liste des Offenen), wird gefragt, wenn es gebraucht
  wird, oder nur über genau eine Funktion geändert. Eine mitgeführte Kopie verlangt,
  dass sich jede Änderungsquelle meldet, und die eine, die es vergisst, fällt erst viel
  später auf (Belege: GameLoop2 §26 und §63, Höhe und Insel in WingsOfFury).
- **Eine Reservierung hat ein Ende [A].** Eine Sperre, Reservierung oder ein treuhänderisch
  gehaltener Wert gilt nur, solange der Halter lebt und bei der Sache ist. Wer reserviert,
  legt fest, wodurch sie endet, sonst bleibt sie für immer liegen (Belege: verwaiste
  Treuhand-Beträge in myLangSite, ein für immer reservierter Jeep in WingsOfFury).

---

## §7 Formate zwischen Projekten sind Verträge  [A/B]

- Ein Format, das ein zweites Projekt oder ein Export/Import liest, wird im
  Steckbrief als **Vertrag** geführt: wer schreibt, wer liest, wo es liegt.
- Ein Vertrag wird **nicht einseitig geändert.** Änderung heißt: Version
  erhöhen, beide Seiten nachziehen, im `doc/` festhalten.
- Ein Export ohne Import ist eine halbe Funktion. Wenn der Import fehlt, steht
  er als benanntes TODO da, nicht als „später mal".

---

## §8 Namens- & Datei-Konventionen  [B]

- **Dateinamen und Pfade ASCII** (`ae/oe/ue/ss`). **Inhalte** — Texte,
  Kommentare, Protokolle — tragen **echte Umlaute** `ä ö ü ß`.
- Dateien `kebab-case`, Funktionen `camelCase`, Klassen/Konstruktoren
  `PascalCase`, Konstanten `UPPER_SNAKE`.
- Verbindliche Suffixe, wo die Rolle es hergibt: `*Dialog` · `*Reader`/
  `*Writer` (Persistenz) · `*Renderer` · `*Panel` · `*Controller` ·
  `*Factory` · `*Manager` · `Base*`.
- Jede nicht-triviale Funktion hat einen Kopfkommentar mit ihrer **Rolle**:
  ein Satz, wofür sie da ist und was sie ausdrücklich **nicht** tut.
- `*-legacy` / `*-demo` / `*-test`-Dateien im Produktivbaum sind Altlasten.
  Sie werden im `doc/` gelistet mit Vermerk „tot / abhängig / zu löschen".
  Löschen ist [B] **nachdem** die Referenzfreiheit belegt ist.

- **Ein Name hat im Projekt genau eine Bedeutung [A].** Zwei Funktionen, die gleich
  heißen und anders rechnen, oder ein Wert, dessen Sinn vom Ort abhängt, sind Fehler.
  Sonderwerte wie 0 bedeuten überall dasselbe, nicht einmal „keine“ und einmal
  „unbegrenzt“ (Belege: GameLoop2 §33 und §52, WingsOfFury 2026-11).
- **Die Projektvorlage bringt Ordnung mit [B].** `bin/new-project.sh` legt `.gitattributes`
  (festes Zeilenende), `.gitignore` (Sperrliste für Schlüssel, ein Ort für Wegwerf-Skripte)
  und `.ignore` (hält Suchen sauber) an. Der Bestand wird deshalb nicht umgestellt (§0).

---

## §9 Dokumentations- & Mockup-Pflicht  [B]

- **Alle Projektdokumente liegen in `doc/`.** Kein loses `.md`/`.txt` im
  Projekt-Root außer den Ankerdateien (CLAUDE.md, UNIVERSAL-Kopie,
  `Prompt_Handling.txt`, `WEITERMACHEN_PROMPT.txt`).
- **Mockup-First.** Vor einem neuen oder geänderten Dialog- oder
  Seiten-Layout zuerst ein Mockup — `mockup-*.html` oder ein
  `Schema_<Thema>.txt` im `doc/` → **Freigabe** → Implementierung.
  Ein HTML-Mockup baut mit DENSELBEN Dateien wie die App (§21).
- **Jede Ausnahme** von diesen Guidelines wird als Code-Kommentar **und** im
  `doc/` begründet.
- **Eine veraltete Datei behält nie ihren Originalnamen [B].** Ein Altstand
  wird mit `<DATUM>`-Suffix archiviert — auch dann, wenn die bereinigte
  Neufassung woanders angelegt wurde. Ein **toter** Verweis ist harmloser als
  ein **irreführender**: der tote meldet sich beim ersten Öffnen, der andere
  nie.
- **Kopien fremder Dokumente** tragen im Kopf `QUELLE:` und `STAND:`, und beim
  Erneuern wird das Datum mitgezogen. Eine Kopie ohne Kopfblock ist eine
  Altlast.
- **Dokumentation, die dem Code widerspricht, ist ein Bug.** Wer eine Struktur
  ändert, korrigiert im selben Schritt `CLAUDE.md` und `doc/`. Eine veraltete
  Architekturbeschreibung ist schlimmer als keine — sie wird geglaubt.
- Jedes Projekt hat eine `CLAUDE.md` im Root mit: Was das Projekt ist,
  Start-/Run-Befehl, Einstiegspunkt, Lesereihenfolge, Verweis auf diese Datei
  und auf `doc/GUIDELINES.md`.

---

## §10 Task-Workflow für größere Änderungen  [B]

Aus `Prompt_Handling.txt` (im Repo, geladen über den Skill `aufgaben-ablauf`, nie kopiert):

- Größere Aufgabe **[BT]** → `Task_<DateTime>_<Name>.txt` (PD) im `doc/`;
  Schritte `[m/n]` mit Risikoklasse `[A]/[B]/[C]`; Modell-Empfehlung;
  „unnötige Schritte" markieren + begründen. Zwischenschritte als `[n+i.j/m]`.
- Kleine Aufgabe **[ST]** → keine PD, aber `progress_<DateTime>_<Name>.txt`.
- `progress_<DateTime>_<Name>.txt` nach **jedem** Schritt: Prompt,
  Zusammenfassung, Vorschläge, tatsächliche Lösung, Runtime-Verify-Liste.
- `WEITERMACHEN_PROMPT.txt` zum Fortsetzen nach `/clear`; nennt immer die
  aktive PD. Wird sie zu lang: mit `<DATUM>`-Suffix archivieren und bereinigt
  neu anlegen (nur offene TODOs).
- **Die Lesefolge steht in der `CLAUDE.md` des Projekts [B]** (Abschnitt „Einstieg“), nicht als
  Block in der `WEITERMACHEN_PROMPT.txt`. Die CLAUDE.md lädt von selbst; ein Block zum Einfügen
  hatte vier Kopien.
- **Abschluss-Block** als letzte Zeilen jeder Ausgabe (Wortlaut in
  `KERN.md`). **Die letzte Zeile ist die wichtigste:** was
  ausgelassen, verworfen oder bewusst anders entschieden wurde, wird
  namentlich genannt — auch eine eigene Empfehlung, die der User verworfen hat.
- **Runtime-Verify gehört dem User.** Was nur im Browser sichtbar ist, wird
  als benannte Checkliste (`A1–A9`) in der progress-Datei hinterlassen, nicht
  als „funktioniert" behauptet. Ein grüner Selbsttest ist kein Darstellungstest.

---

## §11 Tastatur & Maus: ein Register als Single Source of Truth  [B]

- Alle Tastenkürzel stehen in **einem** Register. Die eingebaute Hilfe liest
  dieses Register; sie führt keine zweite Liste.
- Ein Bedienelement **ohne** Taste braucht keinen Registereintrag, aber einen
  Absatz in der Hilfe.
- **Eine Geste, die man kennen muss, ist keine Bedienung.** Was nur durch
  Ausprobieren auffindbar ist, bekommt entweder eine sichtbare Schaltfläche
  oder einen Eintrag in der Hilfe.
- Die Hilfe-Taste steht im Steckbrief (§14).

---

## §12 Einstellungen sind persistent  [B]

- Was der Nutzer einstellt, ist beim nächsten Start noch da: Ansicht, Modus,
  Panel-Zustand, zuletzt gewähltes Element, Fenstergröße, Sprache.
- Der Ablageort und der Schlüsselname stehen im Steckbrief.
- Eine Einstellung, die nur im Speicher lebt, ist ein Bug, kein fehlendes
  Feature — sie sieht im Test aus wie fertig.

---

## §13 Mess-Budget: gemessen wird vor optimiert  [A/B]

- **Performance by Design (seit 2026-10-30):** Programm-Art, Ziel-Geräte, Performance-Budget,
  Pflicht-Bausteine, Messwerkzeuge und die regelmäßige Prüfung stehen in
  `universal/PERFORMANCE_UNIVERSAL.md` („LEISTUNG §Pn", Skill `performance`). Sie gelten ab
  dem ersten Code eines Projekts, nicht erst, wenn es ruckelt.
- **Keine Optimierung ohne vorherige Messung.** Die Messung steht mit Zahl und
  Datum in der progress-Datei.
- Das Projekt hat eine Mess-Anzeige (Bildrate, Zeit je Aufbau, Anzahl der
  gehaltenen Ressourcen) und einen Weg, sie abzulesen. Beides im Steckbrief.
- Bei allem, was Ressourcen hält (Bilder, Texturen, Geometrien,
  Ereignis-Empfänger, Zeitgeber): Wer aufbaut, gibt auch frei. Die Zahl der
  gehaltenen Ressourcen muss nach einem Umbau auf den Ausgangswert
  zurückgehen; das wird **nachgemessen**, nicht angenommen.
- **Jede Zahl in den Guidelines ist ein Messwert mit Datum.** Eine Zahl ohne
  Datum ist eine Behauptung.

- **Prüfungen schreiben:** Die Regeln stehen in `universal/PRUEFSTAND_UNIVERSAL.md`
  („PRÜFSTAND §Sn“, Skill `pruefstand`). Sie gelten für jedes Projekt mit Prüfstand.

---

## §14 Projekt-Steckbrief (jedes Projekt füllt das aus)

Die `doc/GUIDELINES.md` jedes Projekts beginnt mit dieser Tabelle. Sie besetzt
die Rollen dieser Datei und ist der Grund, warum es je Projekt keine zweite
Regelkopie braucht.

**Ausfüll-Pflicht [B]: kein Feld bleibt leer, und kein Feld wird geraten.**
Wo eine Rolle noch nicht besetzt ist, steht **nicht** „—", sondern der Satz
**„existiert nicht — Auslöser: <namentliche Bedingung>"** (zum Beispiel „ab
dem zweiten eigenen Dialog"). Ein leeres Feld ist nicht unterscheidbar von
einem vergessenen; ein benannter Auslöser macht aus einer Lücke eine
**Terminsache**.

**Findbares entfällt [B]:** Steht ein Wert schon in der `CLAUDE.md` des Projekts oder ist er ohne Suche
im Code zu sehen, entfällt seine Zeile. Sonst stünde er doppelt und driftet.

| Rolle | Projekt-Wert | Auslöser, falls (noch) nicht vorhanden |
|---|---|---|
| Sprache/Stack + Zielbrowser | | — |
| Projektpfad | | — |
| **Lebensdauer: Wegwerf-Werkzeug oder Langläufer?** | | — |
| **Größter denkbarer Datenverlust** | | — |
| **Auslieferungsform** (Standalone-Datei / Seite / Build) | | — |
| Einstiegspunkt + Start-/Run-Befehl | | |
| Build-Befehl + erwartete Artefaktzahl | | |
| Prüfstand: Startbefehl + erwarteter Stand (§10/§13) | | |
| Wer führt Git/Deploy aus | | — |
| Netz-Abhängigkeiten (CDN, Fonts, API) | | — |
| Token-Quelle (§3) | | |
| Dialog-Basisbaustein (§2) | | |
| Dialog-Standardbreite + Form-Baustein (§24) | | |
| Formular-/Bedienelement-Fabriken (§2) | | |
| Bestätigungs-Dialog (§2) | | |
| Schichten-Ist (§4) | | |
| God-Datei(en) (§5) | | |
| Persistenz-Schlüssel + Paare (§6) | | |
| Format-Verträge nach außen (§7) | | |
| **Lesbarkeit je Sammlung (§31)**: Sammlung → wer liest → Erlaubt-Liste der Felder → Test | | ab der ersten Sammlung, die ein anderer als der Eigentümer liest |
| Einstellungs-Ablage (§12) | | |
| Shortcut-Register + Hilfe-Taste (§11) | | |
| Mess-Anzeige + Ablesen (§13) | | |
| **Leistung: die sieben Zeilen aus LEISTUNG §P8** (Programm-Art … letzte Prüfung) | | |
| i18n-Namensraum + Vorgabesprache (§15) | | |
| Graphify-Scope + Neubau-Auslöser (§1) | | |
| Text-Werkstatt + Sprachdateien (§17) | | |

**Die drei fett gesetzten Zeilen haben keinen Auslöser — sie sind
Pflichtantworten vor der ersten Zeile Code**, weil sie alles andere steuern:

- **Lebensdauer** entscheidet über die halbe Strenge dieser Datei.
- **Größter denkbarer Datenverlust** bestimmt, welche Regel im Projekt **ganz
  oben** steht. Wer diese Frage nicht stellt, gewichtet §6 und §12 nach Gefühl.
- **Auslieferungsform** entscheidet, ob eine Aufteilung in mehrere Dateien ein
  Fortschritt oder ein Rückschritt ist (§0, unnötiger Schritt Nr. 2).

---

## §15 Web-eigene Pflichten (in der Java-Fassung nicht vorhanden)  [A/B]

- **i18n:** Alle sichtbaren Texte laufen über eine Übersetzungsfunktion. Der
  Namensraum und die Vorgabesprache stehen im Steckbrief.
  **Vom Nutzer eingetippter Text ist ein DATUM, kein Übersetzungsschlüssel** —
  die Auflösung nimmt zuerst die Daten, dann den Schlüssel.
  Die Sprachtabellen sind deckungsgleich: gleiche Schlüssel, keine fehlenden,
  keine verwaisten. Das wird geprüft, nicht angenommen.
- **Barrierefreiheit:** Ein Dialog fängt den Fokus, reagiert auf Escape und
  gibt den Fokus beim Schließen zurück. Bedienelemente sind mit der Tastatur
  erreichbar. Zustandsänderungen, die nur farblich sichtbar sind, werden
  zusätzlich angesagt.
- **Fehler sind sichtbar:** Ein gefangener Fehler, der nur in der Konsole
  landet, ist ein stiller Fehler. Es gibt eine Sammelstelle, die Fehler zählt
  und anzeigt.
- **Netz-Abhängigkeiten stehen im Steckbrief.** Was über ein CDN geladen wird,
  wird namentlich mit Version genannt. Eine Standalone-Datei, die ohne Internet
  nicht startet, sagt das in ihrer `CLAUDE.md`.
- **Kein `innerHTML` mit fremden oder Nutzer-Daten.** Text wird als Text
  gesetzt.

- **Interne Dateien gehen nicht online [A].** Ab dem ersten Deploy gibt es eine
  Ausschlussliste (bei Vercel `.vercelignore`): Anker- und Regeldateien, `doc/`, Werkzeuge,
  Prüfungen, Sicherungen, Arbeitsdateien, persönliche Daten. Vor dem Eintragen zeigt ein
  Trockenlauf, dass keine bleibende Seite etwas Ausgeschlossenes lädt. Danach folgt die
  Abrufprobe: `CLAUDE.md`, `WEITERMACHEN_PROMPT.txt` und eine Datei aus `doc/` liefern online
  404. Eine Positivliste geht bei Seiten ohne Build nicht, weil dort der Projektordner selbst
  ausgeliefert wird. Belege: german, tailor und WingsOfFury 2026-11, myLangSite 2026-06.
- **Gesten schließen sicher ab [B].** Wo ein Projekt `setPointerCapture` oder Gesten mit
  mehreren Fingern nutzt, hören sie Bewegen, Loslassen und Abbruch am Fenster. Jedes
  `pointerdown` hat einen sicheren Abschluss, auch über `pointercancel`. Beleg: Ein Daumen
  zählte als zwei Finger (WingsOfFury 2026-11).

---

## §16 Wie du fragst und wie du ausgibst  [B]

Der verbindliche Wortlaut steht in `KERN.md`, das in jeder Sitzung lädt. Kurz:

- Höchstens 4 Fragen pro Runde, einfache Sätze, letzte Option immer
  „Etwas anderes — ich schreibe es hin", und bei jeder Frage steht, was ohne
  Antwort passiert.
- `Question:`- und `Instruction:`-Blöcke stehen am **Ende** der Ausgabe, mit
  Trennlinien, durchnummeriert, eine Sache je Nummer.
- Keine Paragraphen-Nummern in der Frage selbst.
- Bei jeder neuen Implementation werden die konkreten Tasten oder Klicks
  genannt, mit denen man sie anzeigen und testen kann.
- **Ein Skript, das der User startet, schließt sich nicht selbst.** Jede
  `.sh`/`.bat`/`.ps1`, die er selbst aufruft, endet mit einer Warte-Zeile auf
  **einen** Tastendruck — Enter, ESC oder jede andere Taste (`read -n 1 -s -r`,
  **nicht** `read -p`, das Enter verlangt und ESC ignoriert). Sonst schließt
  sich das Fenster, bevor er die Ausgabe lesen kann; eine Ausgabe, die niemand
  liest, ist so gut wie nicht geschrieben — und sie erweckt den Eindruck, es
  sei etwas geprüft worden. Die Warte-Zeile steht am Ende **auch im
  Fehlerfall**, lässt den Exit-Code unverändert und entfällt, wenn die Eingabe
  kein Terminal ist (`[ -t 0 ]`) — sonst hängt jeder automatisierte Aufruf.
  Ab dem **zweiten** Skript bekommt sie einen eigenen Baustein (§2), nicht
  dreimal dieselben fünf Zeilen. Wortlaut und Referenz-Umsetzung:
  `Prompt_Handling.txt`, Abschnitt „EIN SKRIPT SCHLIESST SICH NICHT SELBST",
  und `bin/_wait.sh` im Guidelines-Repo.

---

## §17 Text-Werkstatt: jeder Text einer Oberfläche ist bearbeitbar, prüfbar, übersetzbar  [A/B]

> **Verbindlich ab 2026-09-27**, bestellt vom User im Projekt Schnittmuster
> (Vorbild: die Prüfseite der Tooltip-Texte, `bin/make-tooltip-review.js` →
> `doc/tooltip-texte-pruefen.html`, mit Feldern je Teil, Vorschau,
> „Als Datei speichern“).

**Die Regel:** Jedes Programm, das nach diesen Guidelines gebaut wird, führt
ALLE sichtbaren Texte — Beschriftungen, Knöpfe, Tooltips, Hilfe, Meldungen,
Fehlertexte, Seitentexte — in **Sprachdateien** und hat eine
**Text-Werkstatt**: eine Seite aus HTML/JS/JSON, auf der der User

1. **sieht, welcher Text wo steht** — je Eintrag der Schlüssel, der Ort
   (Knopf, Fenster, Abschnitt, Seite; bei Oberflächen aus der laufenden
   Anwendung gelesen, nicht von Hand gelistet) und die Art (Name, Tooltip,
   Hilfe, Meldung);
2. **jeden Text bearbeitet** — je Sprache ein Feld, mit Vorschau, wo die
   Form zählt (Tooltip A·B·C, Knopfname);
3. **eine Sprache hinzufügt** — eine neue Spalte, zunächst leer;
4. **mit einem Knopf „Prüfen“** je Sprache sieht, was **fehlt** (leer oder
   gar nicht vorhanden) und was **verwaist** ist (in der Sprachdatei, aber
   nirgends mehr benutzt), und die Liste auf **„nur fehlende“**, **„nur
   vorhandene“** oder **„alle“** filtert, dazu eine Suche;
5. **das Ergebnis als Datei speichert** (JSON), die übernommen wird.

**Vor dem Anlegen wird GEFRAGT** (nicht angenommen): *Soll die Sprachdatei
neu erstellt oder eine bestehende aktualisiert werden?* Eine vorhandene
Textsammlung (etwa ein `i18n.js`) wird nie still ersetzt — sie wird
übernommen, und was dabei umbenannt oder zusammengelegt wird, steht im
Bericht.

**Form der Dateien** (der Steckbrief nennt sie): je Sprache ein
Schlüssel→Text-Satz in JSON; eine Anwendung, die über `file://` läuft und
kein `fetch()` darf, bindet dieselben Daten als `.js`-Hülle ein
(`window.<Namensraum>_TEXTE = { … }`), erzeugt aus der JSON — es gibt EINE
Quelle, nicht zwei. Die Werkstatt-Seite wird **erzeugt** (Skript in `bin/`),
wie die Tooltip-Prüfseite, damit sie beim nächsten neuen Knopf nicht veraltet.

**Warum das eine Regel ist und kein Komfort:** Texte, die im Code verstreut
stehen, übersetzt niemand vollständig, und eine fehlende Übersetzung fällt
erst auf, wenn ein Nutzer sie sieht. Die Deckungsgleichheit der Sprachen
(§15) wird damit **sichtbar und anklickbar**, nicht nur ein Test. Und der
User korrigiert seine Texte selbst, ohne eine Zeile Code anzufassen.

Die bestehende Pflicht aus §15 („alle sichtbaren Texte laufen über eine
Übersetzungsfunktion", „vom Nutzer eingetippter Text ist ein Datum") bleibt;
§17 gibt ihr die Werkstatt. Für ein Wegwerf-Werkzeug (§14) ist §17 ein
Angebot, für einen Langläufer Pflicht — **Auslöser: der erste Text, der in
einer zweiten Sprache erscheinen soll, oder der zwanzigste Text überhaupt**.

---

## §18 Quick Buttons: die Knöpfe gehören an das, was man bearbeitet  [A/B]

> **Verbindlich ab 2026-09-28**, bestellt vom User im Projekt Schnittmuster:
> *„Wir nennen diese Art Buttons von jetzt an ‚Quick Buttons'. … dass du mir
> von jetzt an immer vorschlägst für Optionen, bei denen es sich in einem
> Projekt anbietet ‚Quick Buttons' zu erstellen, diese zu erstellen und oder
> fragst, ob ich es möchte, wenn es Sinn macht."*
> Vorbild: die Linien-Insel des Schnittmuster-Generators
> (`doc/mockup-linien-knoepfe.html`).

**Was ein Quick Button ist:** ein Knopf, der erscheint, sobald ein Element
angewählt ist, und genau die Handlungen an DIESEM Element anbietet — als
kleine Insel über der Arbeitsfläche (dort: rechts oben, direkt unter der
Leiste), **dieselben Symbole wie in der Leiste, nur größer** (dort 1,5-fach),
mit Tooltip Name · Wirkung · Taste. Ein Zahlenfeld, das zur Handlung gehört
(dort: die Nahtzugabe in mm neben „Schneiden"), steht mit in der Insel.
Ohne Anwahl ist die Insel weg.

**Die Regel:**
1. **Vorschlagen oder fragen — immer.** Wo eine Option an einem angewählten
   Element hängt (Kurve/Gerade, Punkt dazu, schneiden, löschen, ein Wert, der
   nur für dieses Element gilt), schlage ich einen Quick Button vor oder frage,
   ob er gewünscht ist. Nicht still eine Zeile, ein Menü oder ein
   Seitenleisten-Feld dafür bauen.
2. **Ein Weg, zwei Orte:** der Quick Button ruft DENSELBEN Weg wie Taste,
   Menü oder Feld — kein zweites Verhalten (§2). Ein Zustand, den er zeigt
   (gedrückt, gesperrt, Wert), wird aus derselben Quelle nachgezogen.
3. **Mockup zuerst (§9):** Lage, Größe, Reihenfolge und welche Knöpfe je
   Elementart erscheinen, werden als Mockup freigegeben.
4. **Der Name steht im Code und in der Doku:** Quick Buttons heißen so — in
   Kommentaren, im `doc/`, in Fragen an den User.

**Warum das eine Regel ist:** eine Handlung, die weit weg vom Element steht
(eine Zeile oben, ein Menü, die Seitenleiste), sucht man; eine, die neben
dem Element auftaucht, findet man. Und wer mit dem Blick auf dem Element
bleibt, arbeitet schneller und verklickt sich seltener.

---

## §19 Jedes Bedienelement hat eine Kennung — sichtbar per Schalter, kopierbar  [A/B]

> **Verbindlich ab 2026-09-28**, bestellt vom User im Projekt Schnittmuster:
> *„In den Universellen Guidelines festhalten, dass von jetzt an alle
> Bedienelemente in jedem Programm eine eindeutige ID brauchen, die per
> Toggle immer angezeigt und ins Clipboard kopiert werden kann."*

**Die Regel:**
1. **Jedes Bedienelement** — Knopf, Feld, Schalter, Menüeintrag, Quick
   Button (§18), Griff, Punkt, Linie und jedes Stück einer Linie in einer
   Zeichenfläche — hat eine **eindeutige, stabile Kennung**. Stabil heißt:
   nachgeschlagen, nicht gezählt — ein neues Element davor ändert sie nicht.
2. **Ein Schalter** („Kennungen") blendet sie ein: am Tooltip, an der Zeile,
   die das angewählte Element nennt, und wo es passt im Bild. Aus = nichts
   davon zu sehen.
3. **Eine Taste kopiert** die gerade gezeigte Kennung in die Zwischenablage
   (Vorbild Schnittmuster: Strg+C, nur wenn eine Kennung zu sehen ist und
   kein Text markiert ist; sonst gehört die Taste dem Betriebssystem). Die
   Zeile bestätigt „Kopiert: …"; scheitert das Kopieren, sagt sie es.
4. **Ein Element ohne Kennung ist ein Befund**, kein Detail: die Register
   melden es (Prüfstand), statt eine Nummer zu erfinden.

**Warum:** der User meldet Fehler und Wünsche an einem Element. Ohne Namen
heißt es „der Punkt da oben links" — mit Namen ist der Befund eindeutig,
nachbaubar und im Protokoll wiederzufinden.

---

## §20 Tooltips sprechen zum Benutzer — und verdecken nie ein offenes Fenster  [A/B]

> **Verbindlich ab 2026-09-29**, bestellt vom User im Projekt Schnittmuster:
> *„Tooltips dürfen niemals an mich als Entwickler adressiert sein. z.B.
> Freies verschieben [...] Der Weg von früher! <- Der Benutzer weiß nicht,
> was das bedeutet."* und *„Tooltips dürfen niemals kleine Fenster, die sich
> beim Klicken auf eine Combobox eines Buttons öffnen, verdecken."*

**Regel 1 — jeder sichtbare Text spricht zum BENUTZER.** Das gilt für
Tooltips, Hilfetexte, Beschriftungen, Meldungen und Dialoge. Verboten sind:

1. **Entwicklungsgeschichte:** „bisher", „der Weg von früher", „wie vorher",
   „die alte Anordnung", „so war es bisher", „nicht mehr …", „neu seit …".
   Der Benutzer kennt keinen früheren Stand. Beschrieben wird, was das
   Element **jetzt** tut. Ein früherer Standard heißt „Vorgabe".
   **Erlaubt** ist „vorher" nur, wo es die eigene letzte Handlung des
   Benutzers meint („der vorige Maßsatz", „fragt vorher nach").
2. **Pläne und Baustellen:** „kommt später", „noch nicht gebaut",
   „(kommt in …)". Was es nicht gibt, steht nicht in der Oberfläche.
3. **Arbeitsnamen:** Aufgaben-Kennungen (PD, W27, [3/9]), Paragraphen (§),
   „Mockup", Datei-, Funktions- und Variablennamen, Speicher-Schlüssel.
4. **Texte über abgeschaltete Wege:** eine Oberfläche, die der Benutzer
   nicht mehr erreichen kann, wird in der Hilfe nicht beschrieben.

**Die einzige Ausnahme ist ein ausdrücklicher Debug-Weg:** was nur mit dem
Schalter der Kennungen (UNIVERSAL §19) oder in einer Debug-Anzeige
erscheint, darf technische Namen tragen — dort sind sie gewollt.

**Prüfung:** Der Prüfstand oder Rauchtest liest ALLE Texte der Sprachdatei
und meldet die Muster aus 1–3 namentlich. Was bewusst ausgenommen ist (etwa
Texte einer nicht mehr erreichbaren Oberfläche, deren Code bleibt), steht
mit Grund in einer Ausnahmeliste im Test — nicht still.

**Regel 2 — ein Tooltip verdeckt nie ein offenes Fenster.** Ein kleines
Fenster, das ein Knopf, ein ▾ oder eine Klappliste geöffnet hat, ist die
Stelle, an der der Benutzer gerade arbeitet. Der Tooltip weicht ihm aus:

1. Jedes solche Fenster trägt, solange es offen ist, das Kennzeichen
   „frei halten" (im Web: das Attribut, das der EINE Tooltip abfragt; in
   Java: die Eigenschaft, die der Tooltip-Baustein abfragt). Das Kennzeichen
   setzt der **Baustein des Fensters** (UNIVERSAL §2), nicht jeder Aufrufer.
2. **Jede** Art, den Tooltip zu setzen — am Element, an der Mausspitze, in
   der Ecke — wählt unter mehreren Plätzen den mit der kleinsten Überdeckung
   und bietet dabei Plätze **neben** jedem offenen Fenster an. Keine Art
   darf den Platz „stur" setzen.
3. Ein Tooltip eines Knopfes **im** Fenster steht außerhalb des Fensters.
4. Den eigenen Knopf verdeckt er ebenfalls nie.

**Warum:** Ein Tooltip fängt keine Maus. Liegt er über einem offenen
Fenster, klickt der Benutzer hindurch auf etwas, das er nicht sieht — und
ein Text, den er nicht versteht, hilft ihm nicht, sondern verunsichert ihn.

---

## §21 Ein Mockup ist Single Source of Truth: es lädt die Bausteine der App  [A/B]

> **Verbindlich ab 2026-10-04**, bestellt vom User im Projekt Schnittmuster:
> *„Ich möchte mal ein Mockup, in dem es eine Single Source of Truth gibt. Das
> heißt, wenn ich das Mockup bestätige, sieht es in der fertigen App genauso
> aus wie im Mockup."* — und: *„Dass es für Mockups eine Single Source of
> Truth geben soll, muss in den Universal-Guidelines festgehalten werden."*

**Das Problem:** ein Mockup mit eigenem `<style>` und eigenem Markup ist ein
ZWEITER Entwurf. Nach der Freigabe wird er in der App nachgebaut, und dabei
weichen Abstände, Schriftgrößen, Farben und Knöpfe ab — freigegeben wurde
etwas anderes, als ausgeliefert wird.

**Die Regel:**
1. **Ein HTML-Mockup lädt die echten Dateien der App:** die Token-Quelle
   (§3), das Stylesheet und die Bausteine aus Schicht 2 (§2/§4), über
   relative Pfade (`../css/…`, `../js/base/…`). Es hat KEIN eigenes
   Styling für das, was freigegeben wird.
2. **Was neu ist, wird gleich als Baustein gebaut**, nicht im Mockup: eine
   neue Datei in Schicht 2 und die Regeln im echten Stylesheet. Das Mockup
   füttert diesen Baustein nur mit Beispieldaten — die App füttert ihn
   später mit echten.
3. **Das Mockup darf nur Folgendes selbst enthalten:** Beispieldaten, die
   Beschriftung der Varianten (M1, M2 …) und einen Rahmen, der die Lage in
   der App nachstellt (z. B. eine Seitenleiste in ihrer echten Breite). Der
   Rahmen nutzt dieselben Klassen wie die App.
4. **Bis zur Freigabe hängt der neue Baustein nicht in der App.** Er ist
   schon fertiger Code, aber noch nicht verdrahtet — die App ändert sich
   erst nach dem „Ja".
5. **Nach der Freigabe wird nur verdrahtet, nicht nachgebaut.** Muss am
   Aussehen noch etwas geändert werden, geschieht es im Baustein — und das
   Mockup zeigt es dann von selbst mit.
6. **Prüfung:** das Mockup und die App werden im selben Browser
   nebeneinander angesehen, auch mit leerem Speicher wie auf einem neuen
   Gerät. Weicht etwas ab, ist das ein Fehler im Baustein, nicht im Mockup.
7. **Jedes Mockup ist über den Project Hub erreichbar** — auch am Telefon,
   ohne Laptop (User 2026-10-28: *„mockups immer über project hub erreichbar
   machen. In guidelines festhalten“*). Das Veröffentlichungs-Werkzeug des
   Projekts kopiert das Mockup samt **allen** geladenen Bausteinen (ganze
   Import-Kette) und Datendateien nach `project-hub/mockups/<projekt>/`;
   die Übersicht dort listet jedes Mockup. Ein Mockup gilt erst als
   vorgelegt, wenn es dort läuft (vorher im Hub-Ordner auf fehlende Dateien
   geprüft) und der Hub gepusht ist. Dazu gehört ein Foto und eine Messung des
   Inhalts der echten Seite im Hub, hochkant und quer: Vorhandene Dateien oder
   eine geprüfte Testseite beweisen nicht, dass etwas zu sehen ist.
   „Nur lokal ansehbar“ gibt es nicht; ein
   Artifact oder localhost-Link ist höchstens Zusatz, nie Ersatz.
8. **Ein Mockup mit Editor hat zwei feste Knöpfe** (User 2026-11-14, myLangSite
   Trainer: *„bei Mockups, wenn ich um einen Editor bitte, immer einen Knopf,
   der die Editor-Buttons versteckt, sodass ich ein nahezu originalgetreues
   Abbild des Mockups ansehen kann“* und *„einen Button, der es erlaubt, die
   Anordnung als eine Datei zu speichern, zum Beispiel als JSON oder als Text,
   sodass ich es dir schicken und du es einbauen kannst“*). Editor heißt: der
   User kann im Mockup etwas anordnen, verschieben oder einstellen.
   - **Editor aus/ein:** ein Knopf blendet ALLE Bedienelemente des Editors
     aus (Griffe, Raster, Rahmen, Werkzeugleiste des Editors) und wieder ein.
     Ausgeblendet sieht das Mockup aus wie die App; nur dieser eine kleine Knopf
     bleibt sichtbar. Vorbild: WingsOfFury.
   - **Anordnung speichern:** ein Knopf lädt den aktuellen Stand als Datei
     herunter (JSON oder Text, lesbar, mit Datum im Namen). Diese Datei schickt
     der User zurück; Claude baut sie ein, ohne nachzufragen, was gemeint war.
     Laden einer solchen Datei ins Mockup gehört dazu, damit ein Stand
     weiterbearbeitet werden kann.
   - **Der Weg zurück bleibt sichtbar** (User 2026-11-14: *„vom eingeblendeten
     Modus der Editor-Buttons … diesen Button wieder sichtbar zu machen, dass
     ich auch wieder zurück kann“*). Ein Knopf, der andere Knöpfe ausblendet,
     blendet sich nie selbst aus. Er steht in beiden Zuständen an derselben
     Stelle, ist gut erkennbar (nicht blass) und zeigt, welcher Zustand gilt.
     Das gilt im Mockup (Editor aus/ein) und genauso in der App, wenn sie
     einen Knopf „alle Knöpfe ausblenden“ hat.
   - **Der Editor gilt für jede anordenbare Leiste der Seite** (User
     2026-11-14: *„den gleichen Editor für den Trainer und nicht nur für den
     Editor“*). Hat eine Seite mehrere Leisten oder Zustände (z. B. Üben und
     Bearbeiten), lässt derselbe Editor alle anordnen. Eine Datei enthält alle
     Anordnungen.
   Gefragt wird nicht, ob ein Editor gewünscht ist; das sagt der User selbst.

**Ausnahme:** ein Mockup, das nur eine IDEE skizziert (Varianten
vergleichen, noch keine Gestalt), darf frei gezeichnet sein — dann steht im
Kopf „Skizze, nicht Single Source of Truth", und vor dem Bau folgt ein
Mockup nach dieser Regel.

**Warum:** Was freigegeben wird, soll ausgeliefert werden — Zeichen für
Zeichen. Zwei Fassungen derselben Oberfläche laufen auseinander wie jede
doppelte Wahrheit (§2).

---

## §22 Eine Fehlermeldung schließt der Benutzer — nie die Zeit  [A/B]

> **Verbindlich ab 2026-10-06**, bestellt vom User im Projekt myLangSite:
> *„Die Fehlermeldung sah schlecht aus. Ihr Design passte nicht zum Rest der
> App und ich konnte sie nicht bestätigen, um sie zu entfernen, sondern musste
> warten. […] in die universal-guidelines aufnehmen, dass sich
> Fehlermeldungen immer durch den Benutzer bestätigen und dadurch schließen
> können lassen müssen.“*

**Die Regel:**
1. **Jede Fehlermeldung bleibt offen, bis der Benutzer sie schließt** — mit
   einem sichtbaren Knopf („OK“), dem ✕ und der Escape-Taste. Sie verschwindet
   **nie** nach einer Zeit von selbst, auch nicht „nach 5 Sekunden“.
2. **Es gibt genau EINEN Baustein für Fehlermeldungen** (UNIVERSAL §2), der
   Bestätigungs-Dialog aus dem Steckbrief (§14). Er erzwingt Regel 1 selbst —
   eine Option „autoClose“ für Fehler wird im Baustein überschrieben, nicht dem
   Aufrufer überlassen.
3. **Jede andere Toast-/Hinweis-Funktion im Projekt leitet den Typ „Fehler“
   an diesen Baustein weiter.** Selbstgebaute Toasts mit eigenem Aussehen sind
   für Fehler verboten; für kurze Erfolgsmeldungen erlaubt, solange sie das
   Aussehen der App tragen (Token-Quelle, §3).
4. **Dasselbe gilt für Hinweise, die der Benutzer lesen muss** (Warnungen,
   Hinweiszeilen in einem Fenster): Was nicht von selbst verschwindet, hat
   einen Weg, es zu schließen. Ein Hinweis ohne Schließen-Knopf ist ein Befund.
5. **Prüfung:** Der Prüfstand/Rauchtest sucht nach Fehler-Toasts mit Zeitgeber
   (`setTimeout` + Entfernen bei Typ „error“) und meldet sie namentlich.

**Warum:** Eine Fehlermeldung, die verschwindet, bevor sie gelesen ist, ist so
gut wie nicht gezeigt — der Benutzer weiß danach nicht, was schiefging, und
muss den Fehler wiederholen, um ihn noch einmal zu sehen. Und wer warten muss,
bis eine Meldung den Bildschirm freigibt, wird von der App aufgehalten statt
informiert.

---

## §23 Ein Dialog passt ohne Scrollen auf den Bildschirm  [B]

> **Verbindlich ab 2026-10-08**, bestellt vom User im Projekt myLangSite:
> *„Dialoge sind, zumindest auf der Desktop Version, so anzulegen, dass sie
> ohne Scrollen vollständig zu sehen sind. Diese Vorgabe muss nicht unter
> allen Umständen zu erzwingen, aber sollte immer dort, wo es möglich ist
> angewendet werden, um die Übersichtlichkeit und die Bedienbarkeit zu
> erhöhen.“*

**Die Regel:**
1. **Ein Dialog ist auf dem Desktop ganz zu sehen, ohne zu scrollen** —
   Text, Felder und Knöpfe. Maßstab ist ein Laptop-Fenster: **1366 × 650 px
   Innenfläche**. Auf dem Handy gilt die Regel, wo es geht.
2. **Wo es möglich ist, wird es gemacht.** Mittel in dieser Reihenfolge:
   kleinere Abstände und Symbole, Angaben nebeneinander statt untereinander,
   ein leerer Kopf entfällt, Nebensachen klappen auf. Ein Text wird dafür
   nicht unverständlich gekürzt.
3. **Wo es nicht geht** (lange Listen, große Formulare), scrollt nur der
   Inhalt. Überschrift und Knöpfe bleiben stehen; der Knopf zum Bestätigen
   ist nie unter dem Rand versteckt. Die Ausnahme steht als Kommentar am
   Dialog.
4. **Prüfung:** Ein neuer oder geänderter Dialog wird bei 1366 × 650
   gemessen (Höhe des Dialogs ≤ Fensterhöhe). Das Mockup (§21) zeigt ihn in
   dieser Größe.

**Warum:** Was man erst suchen muss, übersieht man. Ein Bestätigungs-Dialog,
dessen Hinweis oder Knopf unter dem Rand liegt, wird bestätigt, ohne dass
der Hinweis gelesen wurde.

Die **Form** des Dialogs regelt §24: §23 sagt, dass er passt, §24, wie
groß er ist. Kompakter machen (Regel 2) heißt nicht flacher machen.

---

## §24 Ein Dialog hat die Form des Goldenen Schnitts und nutzt seine Höhe  [B]

> **Verbindlich ab 2026-10-09**, bestellt vom User im Projekt myLangSite:
> *„Der Stunde verschieben / löschen Dialog ist jetzt zu flach. […] Ich
> möchte sie aber wieder höher, sie sollen den Platz in der Höhe ausnutzen
> ohne Scroll. […] von der Dialoggröße her, entsprach die Höhe und Breite der
> alten Dialoge eher meinem ästhetischen Empfinden. Bitte Best Practise bzw.
> Goldenen Schnitt anwenden und in Universal-Guidelines festhalten.“*
> Gemessen: der frühere Löschen-Dialog war 500 × 821 px — fast genau
> hochkant im Goldenen Schnitt (500 × 1,618 = 809). Der kompakte Ersatz nach
> §23 war 600 × 365 px — fast quadratisch-flach; das wirkte gequetscht.

**Die Regel:**
1. **Ein Dialog mit Eingaben** (Felder, Auswahl, Nachricht) steht
   **hochkant im Goldenen Schnitt: Höhe = Breite × 1,618.** Die
   Standardbreite steht im Steckbrief (§14); ohne Angabe gilt 500 px →
   Höhe 809 px.
2. **Die Höhe ist fest, nicht „so hoch wie der Inhalt“:**
   `height: min(Breite × 1,618, 90 % der Fensterhöhe)`. So springt der
   Dialog nicht, wenn ein Abschnitt erscheint (Prüfergebnis, Hinweis), und
   der Bestätigen-Knopf steht immer an derselben Stelle.
3. **Der Inhalt nutzt die Höhe:** genau ein Element wächst in den freien
   Platz — das Nachrichtenfeld, eine Liste, eine Vorschau. Abstände bleiben
   Token-Werte (§3); Leerraum wird nicht durch aufgeblähte Abstände
   gefüllt. Gibt es nichts, das wachsen kann, steht der Rest zwischen Inhalt
   und Knopfleiste.
4. **Vorrang:** ohne Scrollen (§23) schlägt die Form. Reicht die feste Höhe
   für die Anordnung untereinander nicht (Laptop-Fenster), wird **zuerst
   kompakt angeordnet** (Mittel aus §23 Regel 2) — die Höhe bleibt dabei die
   volle erlaubte Höhe, der Dialog wird nicht flacher. Reicht auch das nicht,
   scrollt nur der Inhalt (§23 Regel 3).
5. **Kurze Meldungen** (ein, zwei Sätze und „OK“, §22) sind keine
   Eingabe-Dialoge: sie stehen **quer** im Goldenen Schnitt, Mindesthöhe =
   Breite ÷ 1,618, sonst so hoch wie ihr Text.
6. **Handy** (schmaler als 600 px): Breite 92 % des Fensters, Höhe nach
   Inhalt — die Proportion gilt dort nicht.
7. **Ein Baustein** (§2) setzt Größe und Kompakt-Umschaltung; kein Dialog
   rechnet sich seine Maße selbst.
8. **Prüfung:** das Mockup (§21) zeigt Breite × Höhe, das Verhältnis und ob
   die kompakte Anordnung nötig war — bei 1366 × 650 und bei 1920 × 1080.

**Warum:** Der Goldene Schnitt ist die Proportion, die als ausgewogen
empfunden wird — Buchseiten, Karteikarten und Formulare stehen seit jeher
hochkant in ungefähr diesem Verhältnis. Ein flacher, breiter Dialog wirkt
gedrängt und lässt den Blick in langen Zeilen wandern; ein Dialog, dessen
Höhe mit dem Inhalt springt, verschiebt den Knopf unter der Maus.

---

## §25 Bot-Kontrolle: der Benutzer wird gerufen — sie wird nie umgangen  [B]

> **Verbindlich ab 2026-10-11**, bestellt vom User im Projekt myLangSite:
> *„Nimm in die Regeln auf, dass du mich rufst, wenn eine Bot-Kontrolle kommt.
> Ich bediene dann den Browser solange, bis die Kontrolle abgeschlossen ist.
> […] dass du dann ein Browser Dialog öffnest, der im Vordergrund steht und
> mich ruft.“*
> Anlass: beim Suchen eines Stockfotos zeigte Unsplash „Making sure you're not
> a bot!“; die Aufgabe blieb stehen, statt dass der User die Kontrolle löste.

**Die Regel:** Arbeitet Claude mit einem Browser (Chrome-Werkzeuge) und eine
Seite zeigt eine Bot-Kontrolle — CAPTCHA, „Bist du ein Mensch?“, „Making
sure you're not a bot“, eine Rechen- oder Warteseite eines Schutzdienstes,
Cloudflare- oder ähnliche Prüfung —, dann gilt:

1. **Claude löst, umgeht und klickt die Kontrolle nie selbst** und wartet sie
   auch nicht „passiv ab“. Keine zweite Quelle zum Umgehen suchen, kein
   anderer Abrufweg (curl, Fetch), der die Kontrolle austrickst.
2. **Claude ruft den Benutzer.** Im betroffenen Tab öffnet Claude einen
   Browser-Dialog, der im Vordergrund steht (`alert(...)` über das
   JavaScript-Werkzeug), mit einem Satz, was zu tun ist, zum Beispiel:
   *„Bot-Kontrolle: Bitte mit OK schließen, die Prüfung selbst lösen und im
   Terminal ‚fertig‘ schreiben.“* Dies ist die **einzige Ausnahme** von der
   Browser-Regel „keine JavaScript-Dialoge“ — der Dialog blockiert den
   Browser für Claude, und das ist hier gewollt: Der Benutzer soll ihn ohnehin
   selbst bedienen.
3. **Zusätzlich** steht dieselbe Bitte im Terminal-Text, an erster Stelle der
   Ausgabe, als `Instruction:`-Block (Prompt_Handling.txt). Wo der Dialog nicht
   möglich ist (Seite blockiert Skripte), genügt der Terminal-Text.
4. **Claude tut danach nichts im Browser, bis der Benutzer „fertig“ meldet.**
   Dann holt Claude den Tab-Kontext neu (`tabs_context_mcp`), prüft per
   Screenshot, dass die eigentliche Seite da ist, und macht weiter.
5. **Kommt die Kontrolle wieder** (neue Seite, neuer Abruf), wird neu gerufen.
   Gibt der Benutzer an, dass er die Quelle nicht bedienen will, sucht Claude
   eine andere Quelle **ohne** Kontrolle oder legt die Aufgabe als offene Frage
   ab — er umgeht die Kontrolle nicht.
6. **Die Datei bleibt beim Benutzer, solange Claude sie nicht holen darf:**
   Downloads brauchen weiterhin die ausdrückliche Zustimmung des Benutzers
   (Name, Quelle, Größe); eine gelöste Bot-Kontrolle ersetzt sie nicht.

**Warum:** Eine Bot-Kontrolle trennt Menschen von Automaten — sie vom Automaten
lösen zu lassen, wäre genau das, wofür sie nicht da ist. Der Mensch kann sie in
Sekunden lösen; Claude kann sie gar nicht redlich lösen. Darum ist die
schnellste und richtige Lösung, den Menschen zu rufen, statt stehen zu bleiben
oder zu umgehen.

---

## §26 Chat-Nachrichten: Spalten, klare Kopfzeile, Häkchen nur wo nötig  [B]

> **Verbindlich ab 2026-10-11**, bestellt vom User im Projekt myLangSite
> (Vorbild: der Chat auf Preply): *„Der Chat auf Preply wirkt aufgeräumter,
> weil die Namen und die Schrift im Chat alle auf der selben y-Breite
> anfangen. […] Diese Regeln übernehmen und in die Universalguidelines für
> Chatnachrichten übernehmen.“*

**Die Regel** — gilt für jeden Nachrichtenverlauf (Chat, Kommentare,
Verlauf mit Absendern):

1. **Zwei Spalten.** Die Avatare stehen in einer eigenen, festen Spalte. Sie
   schneidet sich nicht mit der Text-Spalte — kein Text läuft unter einen
   Avatar. Blendet der Benutzer die Avatare aus, entfällt die Spalte: die
   Texte rücken ganz nach links, statt neben einer leeren Spalte zu stehen
   (User 2026-10-11).
2. **Eine Kante.** Name und Nachrichtentext beginnen auf derselben
   x-Position. Hat das Feld der Nachricht einen Innenabstand, rückt der Name
   genauso weit ein.
3. **Kopfzeile: Name groß, Zeit klein dahinter.** Der Name in Textgröße und
   halbfett, die Zeit in der kleinen Schrift und gedämpfter Farbe direkt
   hinter dem Namen — nicht darunter, nicht am anderen Rand.
4. **Alle Felder haben dieselbe Farbe**, eigene wie fremde. Wer schreibt,
   zeigen Avatar und Name, nicht die Farbe des Feldes. **Einzige Ausnahme:**
   Kann der Benutzer Name und Avatar ganz ausblenden, trägt in diesem
   Zustand das eigene Feld einen Hauch Farbe — sonst wäre nicht mehr zu
   sehen, wer schreibt (bestätigt vom User 2026-10-11).
5. **Lese-Häkchen nur, wo sie etwas aussagen.** Eine eigene Nachricht, die
   sicher gesehen wurde, zeigt keins mehr. Sicher gesehen ist sie, wenn die
   Gegenseite danach geschrieben hat oder eine spätere eigene Nachricht
   gelesen ist. Übrig bleiben die eigenen Nachrichten am Ende des Verlaufs:
   alle ungelesenen (✓) und von den gelesenen nur die neueste (✓✓).
   Nachrichten des Systems zählen nicht als „Gegenseite hat geschrieben“.
6. **Avatar und Name sind ab dem ersten Bild da** — nicht erst nach einer
   neuen Nachricht. Kommen die Teilnehmerdaten später als der Verlauf,
   werden sie in die schon gezeichneten Nachrichten nachgetragen.
7. **Ein Baustein** (§2) entscheidet die Häkchen (reine Funktion, prüfbar
   ohne Browser, §4); das Aussehen steht im Stylesheet, Maße als Tokens (§3).

**Warum:** Eine gemeinsame linke Kante lässt das Auge senkrecht lesen statt
im Zickzack. Ein Häkchen an jeder alten Nachricht sagt nichts Neues und
verdeckt das eine, das zählt: ob die letzte Nachricht schon gelesen ist.

---

## §27 Kein Layout Shift: das Layout springt nicht durch kleine Änderungen  [A/B]

> **Verbindlich ab 2026-10-23**, bestellt vom User im Projekt myLangSite: *„Manchmal, wenn eine Scrollbar
> eingeblendet wird, ändern sich die Längen um ein kleines Bisschen. Diese Änderung lässt das Layout auch
> springen. Dieses soll nicht geschehen. Die Regeln, dass von Anfang an darauf zu achten ist, dass
> Layoutelemente durch kleine Änderungen nicht jerken/springen dürfen, muss mit Angabe einer
> Lösungsstrategie, wie es sich von vornherein verhindern lässt, in die Universal-Guidelines.“*
> Anlass: Stundenliste im Dashboard (Reiter Anstehend ↔ Vergangen, gemessen 78 px Sprung) und Listen in der
> Kalender-Seitenleiste (Scrollbar erscheint → Einträge 4 px schmaler, bei normaler Scrollbar 15–17 px).

**Begriff:** Im UX-Design heißt das **Layout Shift** (Layout-Verschiebung). Google misst es als
**CLS — Cumulative Layout Shift**, eine der Core Web Vitals (gut: unter 0,1). Der Sonderfall durch eine
erscheinende Scrollbar heißt **scrollbar-bedingte Verschiebung** („scrollbar layout shift“).
Erlaubt ist eine Verschiebung nur als **direkte Folge einer Handlung des Benutzers** an genau dieser Stelle
(er klappt etwas auf) — nie als Nebenwirkung an anderer Stelle, nie durch Laden, Neuzeichnen oder Zeit.

**Die Regel — von der ersten Zeile an, nicht als Reparatur:**
1. **Platz für Scrollbars reservieren.** Jeder Bereich, der senkrecht scrollen KANN (`overflow: auto|scroll`,
   `overflow-y: auto|scroll`), bekommt **`scrollbar-gutter: stable`**; die Seite selbst (`html`) ebenso.
   Symmetrisch, wo es optisch zählt (zentrierte Inhalte): `scrollbar-gutter: stable both-edges`.
2. **Höhen halten, wenn Inhalt wechselt.** Reiter, Filter, Sortieren, Suchen, Neuzeichnen: Der Bereich wird
   nicht kürzer, als er gerade war (`min-height` = bisher größte Höhe, aus Daten gesetzt). Sonst kürzt der
   Browser die Scrollposition und alles darüber/darunter springt.
3. **Platz vor dem Laden reservieren.** Was später kommt (Bilder, Avatare, Karten, Leisten, Hinweise), hat
   seine Größe schon vorher: feste Maße / `aspect-ratio` / Platzhalter (Skeleton) in Endgröße. Nachgeladener
   Inhalt schiebt nichts weg — insbesondere nichts **oberhalb** des Blicks des Benutzers.
4. **Feste Breiten für wechselnde Texte.** Zähler, Uhrzeiten, Beträge, Countdown: `font-variant-numeric:
   tabular-nums` und eine Mindestbreite; Knöpfe, deren Beschriftung wechselt („Speichern…“), behalten ihre Breite.
5. **Zustände ohne Größenänderung.** Hover, Fokus, Auswahl, Fett-Schrift: Rahmen und Schatten ändern nicht die
   Maße (Rahmen immer da, nur die Farbe wechselt; `outline` statt `border` für Fokus). Fett nur, wenn die
   Breite vorher reserviert ist.
6. **Unvermeidliche Änderungen weich einbinden:** nur mit Übergang, und **ohne Layout zu verschieben**:
   `transform`/`opacity` statt `top/height/margin`; Auf-/Zuklappen mit einer Höhen-Animation an genau der
   Stelle der Handlung (FLIP: First–Last–Invert–Play); Inhalt, der hinzukommt, erscheint als Überlagerung
   (Popover, Tooltip, Toast) statt als eingeschobener Block. `prefers-reduced-motion` wird beachtet.
7. **Scrollposition bewahren.** Wird eine Liste neu gezeichnet, steht danach dasselbe Element an derselben
   Stelle (Scroll-Anker: `overflow-anchor`, oder Position merken und wiederherstellen).

**Prüfung:** Ein Prüfstand meldet jeden scrollbaren Bereich ohne `scrollbar-gutter` namentlich (Datei:Regel).
Jeder neue oder geänderte Bereich wird **gemessen**: Lage eines Bezugs-Elements (z. B. Reiterleiste) vor und
nach der Änderung — Abstand 0 px. Im Browser: DevTools → Performance → „Layout Shifts“, oder
`PerformanceObserver({type: 'layout-shift'})`.

**Warum:** Ein Element, das sich bewegt, während der Benutzer hinsieht oder zielt, kostet Orientierung und
führt zu Fehlklicks (der Knopf rutscht unter die Maus). Auch 4 px sind sichtbar: Das Auge erkennt Bewegung
viel feiner als Größe. Vorbeugen kostet eine CSS-Zeile je Bereich; nachträglich suchen kostet Stunden.

---

## §28 Auth Guard: ohne Anmeldung keine Seite, die eine Anmeldung braucht  [A/B]

> **Verbindlich ab 2026-10-24**, bestellt vom User im Projekt myLangSite: *„Es sollte nicht möglich sein,
> ohne ‚Es scheint, als wären Sie im Moment nicht eingeloggt‘ Warnungsdialog ohne Login in der App zu
> navigieren. Bitte in Universal-Guidelines aufnehmen, dass Apps, deren Funktion einen Login voraussetzt,
> dieses Feature haben müssen.“* Anlass: der Schüler-Kalender öffnete sich ohne Anmeldung als leere,
> halb geladene Seite.

**Begriff:** Das Muster heißt **Auth Guard** (auch *Route Guard*, *Login Guard*; die geschützten Seiten
heißen *Protected Routes*). Endet die Anmeldung, während die Seite offen ist, spricht man von
**Session-Expired-Handling**.

**Die Regel** — gilt für jede App, deren Funktion eine Anmeldung voraussetzt:
1. **Jede Seite, die ohne Anmeldung nichts kann, ist geschützt.** Öffnet sie jemand ohne Anmeldung, erscheint
   sofort ein Fenster „Nicht angemeldet“ mit dem Satz *„Es scheint, als wären Sie im Moment nicht
   eingeloggt …“* und zwei Wegen: **„Anmelden“** und **„Zur Startseite“**.
2. **Das Fenster lässt sich nicht wegklicken, um auf der Seite zu bleiben.** ✕, Escape und Hintergrund
   führen zur Startseite; nichts darunter ist bedienbar.
3. **Nach der Anmeldung zurück an dieselbe Stelle:** die Seite (mit Parametern) wird vorher gemerkt
   (Rückweg-Baustein), die Anmeldung führt dorthin zurück.
4. **Auch während der Nutzung:** endet die Anmeldung (Abmelden in einem anderen Tab, Sitzung abgelaufen),
   erscheint dasselbe Fenster — außer der Benutzer hat selbst „Abmelden“ gedrückt und wird ohnehin
   weitergeleitet (kurz warten, dann prüfen).
5. **Auf die Anmeldung warten, nicht raten:** Beim Laden ist der Anmeldestand kurz unbekannt (Sitzung wird
   wiederhergestellt). Der Guard wartet darauf, bevor er entscheidet — sonst blitzt das Fenster bei
   angemeldeten Benutzern auf.
6. **Ein Baustein (§2), eine Liste:** welche Seiten geschützt sind, steht an EINER Stelle (Liste oder
   reine Funktion, prüfbar ohne Browser, §4). Öffentliche Seiten (Startseite, Anmelden, Rechtstexte,
   öffentliche Profile, Katalog) stehen nicht darin. Der Baustein wird über das Skript geladen, das jede
   Seite ohnehin lädt — nicht je Seite von Hand.
7. **Der Guard ersetzt keine Rechteprüfung.** Daten schützen die Regeln des Servers bzw. der Datenbank;
   der Guard verhindert nur, dass jemand eine leere oder halb geladene Seite bedient.
8. **Texte über die Übersetzung** (§15), Fenster aus dem Bestätigungs-Baustein (§2, §22).

**Prüfung:** Jede geschützte Seite in einem Fenster ohne Anmeldung öffnen (zweite Adresse, privates
Fenster) → Fenster erscheint, Escape führt zur Startseite, „Anmelden“ führt nach der Anmeldung zurück.
Angemeldet → kein Fenster. Eine neue Seite steht im Steckbrief als geschützt oder öffentlich.

**Warum:** Eine Seite, die ohne Anmeldung halb lädt, sieht kaputt aus, wirft Fehler, die nichts erklären,
und lädt zum Klicken ein, das nichts bewirkt. Ein klares Fenster sagt, was fehlt, und bringt den Benutzer
mit einem Klick dorthin, wo es weitergeht.

---

## §29 Dialoge sind app-spezifisch, nie generisch  [A/B]

> **Verbindlich ab 2026-10-29**, bestellt vom User im Projekt WingsOfFury: *„Es gibt noch einen Verstoß. Entweder
> taucht er nicht in den Guidelines auf oder er wird nicht beachtet. Wenn er nicht in den Guidelines auftaucht, muss
> er in die Guidelines aufgenommen werden. Dialoge bitte nicht generisch, sondern app-spezifisch.“*
> Anlass: die Start-Level-Auswahl öffnete die Klappliste des Betriebssystems (am Handy das graue Rad bzw. die
> weiße Liste) — mitten in einem Spiel im Stil der 1940er.

**Begriff:** *Generisch* ist alles, dessen Aussehen der Browser oder das Betriebssystem bestimmt statt der App:
`alert` / `confirm` / `prompt`, die aufgeklappte Liste eines `<select>`, Datums- und Farbwähler des Browsers,
der Tooltip aus dem `title`-Attribut, ein unverändertes `<dialog>` mit Browser-Rahmen, ein Dialog aus einer
Bibliothek mit deren Vorgabe-Aussehen. *App-spezifisch* heißt: Form, Farbe, Schrift, Rahmen, Bewegung und Ton
kommen aus der App und passen zu ihrem Thema.

**Die Regel:**
1. **Keine Oberfläche des Browsers oder Betriebssystems, die der Benutzer sieht.** Kein `alert`/`confirm`/`prompt`
   (einzige Ausnahme: der Ruf bei einer Bot-Kontrolle, UNIVERSAL §25), keine offene Klappliste eines `<select>`,
   kein `title`-Tooltip als einziger Tooltip. Dafür gibt es je Art **einen** Baustein (UNIVERSAL §2): Dialog,
   Auswahl-Liste, Tooltip, Bestätigung, Fehlermeldung (§22).
2. **Der Baustein trägt die Gestalt der App**, nicht nur ihre Farben: Rahmen, Kopf, Knöpfe, Schrift und Übergänge
   entsprechen dem Thema (ein Spiel im Stil der 1940er: Schablonenschrift, Blech, Nieten, Funkspruch-Ton; eine
   Lern-Seite: ihre Karten). Was dafür gebraucht wird, sind Tokens (§3) und Klassen im echten Stylesheet.
3. **Auch der Inhalt ist app-spezifisch.** Ein Dialog fragt in der Sprache der App und zeigt, was dort zählt —
   eine Level-Wahl zeigt Missionen (Name, Bild/Symbol, Lage), nicht nur eine Zeile Text; eine Bestätigung nennt
   die Sache in Worten des Benutzers („Bestenliste leeren?“), nicht „Sind Sie sicher?“.
4. **Das native Element darf bleiben, wo es unsichtbar arbeitet:** ein `<select>` als Datenquelle, Tastatur- und
   Vorlese-Weg ist erlaubt, solange seine aufgeklappte Liste nie erscheint (der Baustein öffnet stattdessen seine
   eigene). Fokus, Escape und Tastatur gelten wie in §15.
5. **Handy eingeschlossen:** gerade dort öffnen die Browser ihre eigenen Wähler. Der Baustein wird am Handy
   genauso app-spezifisch gezeigt (groß genug für den Finger, §23/§24 Regel 6).
6. **Mockup zuerst (§9, §21):** die Gestalt des Bausteins wird als Mockup mit den echten Dateien freigegeben.
7. **Prüfung:** der Prüfstand meldet namentlich jedes `alert(`/`confirm(`/`prompt(`, jedes `<select>` ohne den
   Auswahl-Baustein und jedes `title=`/`.title =` ohne den Tooltip-Baustein. Was bewusst bleibt, steht mit Grund
   in einer Ausnahmeliste im Test.

**Warum:** Eine Systemliste oder ein grauer Browser-Kasten reißt den Benutzer aus der App — er sieht für einen
Moment ein anderes Programm. Was app-spezifisch aussieht und spricht, fühlt sich fertig an; was generisch ist,
sieht aus wie eine Baustelle, auch wenn es funktioniert.

---

## §30 Was andere ändern können, erscheint live  [A/B]

> **Verbindlich ab 2026-11-11**, bestellt vom User im Projekt myLangSite: *„immer alles. In die spezifischen und
> allgemeinen guidelines aufnehmen und das Projekt prüfen, an welchen Stellen ein mögliches live Update fehlt.“*
> Anlass: Die Schülerliste der Lehrkraft zeigte eine angenommene Stunde erst nach dem Neuladen der Seite.

**Begriff:** *Live* heißt: Ändert sich eine angezeigte Angabe in der Datenquelle — durch einen anderen Benutzer,
den Server, einen Zeitablauf oder dasselbe Konto in einem anderen Fenster —, zeigt die offene Seite den neuen Stand
ohne Neuladen. *Einmal laden* (eine Abfrage beim Öffnen, danach nichts mehr) ist das Gegenteil.

**Die Regel:**
1. **Alles, was sich ohne Zutun dieser Seite ändern kann, wird belauscht**, nicht einmal geladen: Listen, Zähler,
   Abzeichen, Status, Preise, Guthaben, „nächster Termin“, Übersichten. Das gilt für jede Seite und jede Rolle.
2. **Der erste Stand des Listeners ersetzt das Einmal-Laden.** Keine zweite Abfrage für dieselben Daten; die Seite
   wartet auf den ersten Stand wie vorher auf das Laden.
3. **Ein Listener je Seite und Datenquelle.** Neuladen eines Seitenteils startet keinen zweiten. Beim Verlassen
   (`pagehide`) und beim Wechsel des Kontos wird er beendet.
4. **Der Abgleich ändert das Stehende, statt neu zu bauen**, wo der Benutzer gerade handelt: eine aufgeklappte
   Übersicht bleibt offen, Fokus, Eingaben und Bildlage bleiben; nichts springt (§27). Mehrere Änderungen kurz
   hintereinander werden gebündelt (wenige hundert Millisekunden), damit nichts flackert.
5. **Kosten bleiben begrenzt:** belauscht wird nur, was auf den Benutzer eingeschränkt ist (die Abfrage-Grenze des
   Projekts gilt unverändert). Große öffentliche Listen ohne Anmeldung dürfen stattdessen in festen Abständen oder
   bei Rückkehr auf die Seite (`visibilitychange`) frisch laden — das ist dann im Projekt-Dokument benannt.
6. **Ausnahmen nur benannt:** was bewusst einmal lädt, steht mit Grund in einer Liste im Projekt-Dokument
   (z. B. abgeschlossene Berichte, die sich nicht mehr ändern). Ohne Eintrag gilt Regel 1.
7. **Fällt der Listener aus**, bleibt der letzte Stand stehen und die Seite sagt es dem Benutzer (§22), statt still
   veraltet zu sein.
8. **Prüfung:** jede neue Leseabfrage, die einmal lädt, ist im Audit nach der Aufgabe ein Befund, sofern sie nicht in
   der Ausnahmeliste steht. Was am Gerät zu sehen ist, steht als Verify-Zeile mit zwei Fenstern (Handelnder und
   Zuschauer) in der progress-Datei.

**Warum:** Eine Seite, die veraltet stehen bleibt, lügt den Benutzer an — er sieht eine Stunde nicht, die gebucht
ist, oder ein Guthaben, das nicht mehr stimmt, und handelt danach. Neuladen ist keine Bedienung, sondern ein
Fehler, den der Benutzer ausgleichen muss.

---

## §31 Lesbar ist das ganze Dokument: Öffentliches und Privates liegen getrennt  [A/B]

> **Verbindlich ab 2026-11-14**, bestellt vom User im Projekt myLangSite nach einem Datenleck: E-Mail, Guthaben und
> Stripe-Kundennummer aller Lehrkräfte waren ohne Anmeldung abrufbar, weil sie im öffentlichen Profil-Dokument lagen.
> Ursachenkette: myLangSite `doc/progress/progress_2026-11-14_datenleck-ursache.txt`.

**Begriff:** Eine *Leseregel* (Firestore-Rules, Supabase-Policy, Storage-Ordner-Regel) gibt immer ein ganzes
Dokument oder eine ganze Zeile frei — nie einzelne Felder. Was im Dokument steht, sieht jeder, der es lesen darf.

**Die Regel:**
1. **Ein Dokument, das andere lesen dürfen, enthält nur Felder, die alle diese Leser sehen dürfen.** Privates —
   Geld, Kontaktdaten, Zahlungs-Kennungen, Sperrgründe, Verwaltungsnotizen — liegt in einem eigenen Dokument mit
   eigener, engerer Regel (z. B. `profil/{uid}/private/wallet`).
2. **Jede lesbare Sammlung hat eine Erlaubt-Liste (Positivliste) ihrer Felder**, im Steckbrief (§14, Zeile
   „Lesbarkeit je Sammlung“). Sie wird ausgefüllt, bevor das erste Dokument dieser Sammlung geschrieben wird.
   Ein neues Feld kommt nur über diese Liste dazu; wer es anlegt, beantwortet: *Wer kann dieses Dokument lesen?*
3. **Ein Test liest als Fremder und als Abgemeldeter** und schlägt fehl, sobald ein Feld außerhalb der Erlaubt-Liste
   ankommt (PRUEFSTAND §S4). Eine Sperrliste bekannter Felder reicht nicht: ein neues privates Feld rutscht durch.
4. **Eine Umstellung ist erst fertig, wenn der alte Ort leer ist.** Kopieren ohne Löschen ist ein offener
   Sicherheitsbefund, kein Zustand. Im Steckbrief steht er als „OFFEN, Risiko“, nie als Beschreibung.
5. **Lese-Audit aller Regeln** vor dem Start mit echten Nutzern und danach alle 10 abgeschlossenen PDs — auch der
   Regeln, die keine PD berührt hat (Prompt_Handling „Code-Audit“).

**Warum:** Die Leseregel selbst war richtig („Profil ist öffentlich“). Falsch war, was im Dokument lag. Kein Test
konnte das melden, und das Audit nach jeder PD sah die nie geänderte Regel nie an. Bemerkt wurde es im Mai, notiert
in einem Fachdokument — und dort vergessen.

---

## §32 Speichern, Löschen, Medien, Abschneiden: vier kleine Pflichten  [B]

> **Verbindlich ab 2026-11-15**, bestellt vom User im Projekt myLangSite nach dem Audit des Vokabeltrainers
> (Kandidaten U1, U2, U3, U5; `doc/progress/progress_2026-11-15_trainer-audit-niedrig.txt`).

1. **Gespeichert wird, wenn die Seite in den Hintergrund geht** (`visibilitychange` → `hidden`), nicht erst beim
   Verlassen. Beim Verlassen (`pagehide`, `beforeunload`) kann das Programm nicht mehr auf das Speichern warten —
   besonders am Telefon, wo der Benutzer nur die App wechselt.
2. **Löschen, das auch Dateien entfernt (Bild, Ton, Anhang), fragt vorher — in der App selbst**, nie mit dem grauen
   Browser-Fenster (kein `confirm`). Form zum Beispiel: erstes Tippen färbt den Knopf rot und zeigt „Noch einmal
   tippen …“, das zweite löscht; nach wenigen Sekunden ohne zweites Tippen ist der Knopf wieder normal.
   Rückgängig, das die Datei nicht zurückholt, ersetzt die Frage nicht.
3. **Ton und Video werden nie erst nach dem Antippen geladen, wenn danach sofort abgespielt wird.** Safari (iPhone)
   spielt nur ab, was im selben Tipp startet; ein Laden dazwischen bricht das ab. Darum vorher laden, im
   Hintergrund und nach dem Sichtbaren. Ob etwas *von selbst* abspielt (ohne Tipp), ist eine Einstellung des
   Benutzers (UNIVERSAL §12), nie fest eingebaut.
4. **Abgeschnittener Inhalt zeigt, dass er weitergeht, und wird nie still gekappt.** Passt Text nicht in seinen
   Platz: er beginnt oben (der Anfang bleibt lesbar), und das Ende blendet sichtbar aus oder zeigt „…“; besser
   noch passt sich die Größe an. Ein Text, der ohne Zeichen endet, lässt den Benutzer glauben, er sei vollständig.

**Warum:** Alle vier Fehler waren unsichtbar, bis Daten fehlten: verlorene Änderungen nach dem App-Wechsel, ein
gelöschtes Bild ohne Rückweg, ein Lautsprecher, der am iPhone stumm blieb, ein Satz, dem das Ende fehlte.

---

## §33 Toter Code: mit Werkzeug finden, in Kategorien melden, nach dem Löschen erneut suchen  [B]

> **Verbindlich ab 2026-11-28**, bestellt vom User im Projekt myLangSite. Anlass: 5000 tote Zeilen im Chat, danach
> 1600 im Kalender. Dabei fanden sich drei Aufrufe ins Leere (ein Name blieb immer „Gebucht“) und fünf
> Datenbank-Lesungen, deren Ergebnis niemand las.

1. **Toter Code wird mit einem Werkzeug des Projekts gesucht, nicht nach Gefühl.** Es nimmt eine Liste von Seiten
   als Umfang. „Benutzt“ heißt: irgendwo im ausgelieferten Code. Tests, Mockups und Doku zählen nicht. Ein Name,
   den nur ein Test benutzt, wird gemeldet, nicht still behalten.
2. **Jeder Fund trägt eine Kategorie.** Werkzeug, Bericht und Projektregel benutzen dieselben Kürzel:

   | Kürzel | Was | Löschen? |
   |---|---|---|
   | T1 | Datei, die keine Seite lädt | ja |
   | T2 | Deklaration ohne Aufrufer (Funktion, Methode, Klasse, `window.x`); auch Ketten „tot ruft tot“ | ja |
   | T3 | Modul-lokal tot: nicht exportiert, Name kommt in der Datei nur einmal vor | ja |
   | T4 | Import, den die Datei nicht benutzt | ja; ganze Zeile nur, wenn die Seite das Modul anders lädt |
   | T5 | Variable, die niemand liest. **Teuer**, wenn ihr Wert aus `await` kommt (Netz, Datenbank) | ja; Ausdruck mit Wirkung bleibt ohne Namen stehen |
   | T6 | Auskommentierter Code (der Kommentar parst als Anweisung) | ja; „geparkt“ nur mit TODO-Kennung |
   | T7 | CSS ohne Element, `@keyframes` ohne Benutzer, leeres `@media` | ja |
   | T8 | Übersetzungs-Schlüssel ohne Benutzer (auch Server-Code zählt als Benutzer) | ja, in allen Sprachen, Cache-Version +1 |
   | T9 | Ausnahme-Eintrag ohne Treffer, auch doppelte | ja |
   | T10 | Aufruf ins Leere: `this.x()` / `Klasse.x()`, aber `x` gibt es nicht | **Fehler**: beheben, nicht nur löschen |
   | K | Konsolen-Hilfe (`debug…`, `getDebugInfo`) | nur melden; was sie ruft, gilt als benutzt |
   | P | Nur Test/Mockup benutzt | nur melden; der User entscheidet |
   | S | Browser-Spiegel einer Server-Datei, ein Test vergleicht beide | behalten |
3. **Vor dem Löschen ein Trockenlauf, Löschen mit Prüfung des erwarteten Inhalts** (Prompt_Handling
   „Massenänderung“). Das Werkzeug selbst löscht nie.
4. **Nach dem Löschen läuft das Werkzeug noch einmal.** Löschen schafft neuen toten Code: Imports, die nur der
   gelöschte Teil brauchte, Übersetzungen und CSS-Klassen seines Textes, lokale Namen, die einen gleichnamigen
   Import verdeckten. Erst ein Lauf ohne neue Funde schließt die Arbeit ab.
5. **Eine Wache im Prüfstand hält den aufgeräumten Bereich bei 0.** Sie war gegen den alten Stand einmal rot
   (PRÜFSTAND §S1). Eine Ausnahmeliste meldet eigene Einträge ohne Treffer (T9).
6. **Grenzen stehen im Werkzeug und im Bericht.** Namen gelten im ganzen Code: Ein gleichnamiger Aufruf an anderer
   Stelle macht eine Methode „lebendig“. Aufrufe über berechnete Namen (`obj[name]()`) zählt das Werkzeug auf und
   prüft sie nicht. Kein Bericht nennt „0 tote Zeilen“ ohne diese Grenzen.

**Warum:** Toter Code ist nicht harmlos. Er kostet Lesungen (Geld), verdeckt echte Fehler und führt beim Lesen in
die Irre. Er entsteht immer wieder neu, also braucht es eine Wache, nicht eine einmalige Aufräumaktion.

---

## §34 Zeitzonen: eine Umrechnung, alle Fälle, ein Test  [A/C]

> **Verbindlich ab 2026-12-01**, bestellt vom User im Projekt myLangSite. Anlass: Lehrkraft und Schüler in
> verschiedenen Zonen sahen verschiedene Uhrzeiten für dieselbe Stunde. Gefunden in drei Aufgaben: sechs eigene
> Umrechner, ein Versatz in ganzen Stunden (Indien 5 statt 5,5), eine Absage-Nachricht mit falscher Uhrzeit,
> sieben Anzeigen in der Zone des Geräts statt der des Profils, ein fester Rückfall auf Berlin.
> Gilt für jede App, in der Zeiten zwischen Menschen oder über Tage hinweg gelten. Zeitzonen sind ein [C]-Gebiet.

1. **Gespeichert wird ein Zeitpunkt in UTC.** Wiederkehrende Zeiten (Wochenplan, Serie) speichern Wanduhr und
   Zone, sonst rücken sie bei der Sommerzeit um eine Stunde. Reine Datumswerte (Geburtstag, Filter „von–bis“)
   werden nie umgerechnet.
2. **Es gibt EINEN Baustein für die Umrechnung**: Wanduhr → UTC, UTC → Wanduhr, Versatz, Zonenname. Dazu einen
   Formatierer je Zone. Keine zweite Fassung, auch keine „kleine Hilfsfunktion“. Gleiches gilt für den Server: dort
   ein eigener Baustein, nicht drei Formatierer in drei Dateien.
3. **Jede Anzeige nennt ihre Zone ausdrücklich**: die Zone im Profil des LESERS. `Intl.DateTimeFormat` oder
   `toLocale…String` ohne `timeZone` ist verboten. Die Gerätezone gilt nur, wenn kein Profil bekannt ist, und in
   Admin-Ansichten für die eigene Uhr.
4. **Ein Text für eine andere Person** (Chat, Mail, Push, Kalender-Eintrag) steht in DEREN Zone. Besser: die Zeit
   als Daten speichern (UTC + Zone) und erst beim Lesen formatieren. Mails nennen die Zone dazu („09:00 (Asia/Tokyo,
   GMT+9)“). Nie eine Anzeige-Zeit eines Geräts als UTC weitergeben.
5. **Kein fester Rückfall auf eine Stadt.** Kann das Profil nicht gelesen werden: die gemerkte Profil-Zone dieses
   Kontos, sonst die Gerätezone. Der Rückfall wird nicht gecacht, der nächste Lesevorgang korrigiert ihn.
6. **Ein Test, der nach jeder Änderung an Umrechnung oder Anzeige läuft und Fehler findet:**
   - Der Baustein läuft durch `bin/tz-check.mjs` dieses Repos (`--modul <pfad>`). Das Werkzeug prüft 12 Zonen, die
     Tage um alle Umstellungen und 4 Gerätezonen gegen einen zweiten Rechenweg. `--rot` zeigt, dass es Fehler findet.
     Eingebunden über den Pfad, nie kopiert.
   - Projekt-Tests laufen in mehreren Gerätezonen (`TZ=…`), nicht nur in der des Entwicklers.
   - Ein Klicktest hat zwei Personen in verschiedenen Zonen UND eine Gerätezone, die nicht die Profil-Zone ist.
   - Eine Wache „eine Quelle“ im Prüfstand verbietet eigene Umrechnung und Formatierer ohne Zone außerhalb des
     Bausteins. Sie war einmal rot (PRÜFSTAND §S1).

**Prüfliste: 16 Fehlerquellen** (jede Aufgabe, die Zeiten berührt, geht sie durch):

| Nr | Fehlerquelle | Woran man den Fehler erkennt | Was ihn fängt |
|---|---|---|---|
| 1 | Datumsformat doppelt gebaut (Bindestrich ↔ Unterstrich) | Kennung verfehlt ihr Dokument | Wache „eine Quelle“ |
| 2 | Nicht in UTC gespeichert | Zeit springt beim Zonenwechsel | Matrix-Test |
| 3 | Gegenseite nicht umgerechnet | Beide sehen dieselbe Ziffer | Klicktest zwei Zonen |
| 4 | Sommerzeit an verschiedenen Tagen (USA, Europa, Süden) | Abstand stimmt nur halbes Jahr | `tz-check.mjs`, Wochen um die Umstellung |
| 5 | Uhrzeit fehlt (Frühjahr) oder doppelt (Herbst) | 02:30 wird Fehler oder falsche Stunde | Anker in `tz-check.mjs` |
| 6 | Tagesgrenze (Mo 23:00 New York = Di 13:00 Tokio) | Falscher Wochentag, „heute“ falsch | Matrix, Klicktest |
| 7 | Krumme Zonen (+5:30, +5:45, 30-min-Sommerzeit) | Zeiten fallen aus dem Raster, „+4h“ statt „+4:30“ | `tz-check.mjs` |
| 8 | Extreme (+14 bis −11, zwei Kalendertage Abstand) | Datum zwei Tage daneben | `tz-check.mjs` |
| 9 | Server: Fristen, Erinnerungen, „jetzt“ vom Gerät | Absage-Frist hängt an der Geräteuhr | Server-Test mit fremder `TZ` |
| 10 | Eingefrorener Text in falscher Zone (Chat, Mail) | Nachricht nennt andere Zeit als Kalender | Text-Test in mehreren Zonen |
| 11 | Zonenwechsel des Nutzers | Wochenzeiten rücken still | Klicktest Zonenwechsel |
| 12 | Falsche Geräteuhr entscheidet | Frist oder Start falsch | Server rechnet |
| 13 | Anzeige 12/24 h, Datumsreihenfolge, Wochenanfang | „11:50 AM“ neben deutschem Text | Sichtprüfung je Sprache |
| 14 | Reine Datumswerte umgerechnet | Geburtstag einen Tag früher | Test mit Gerätezone westlich von UTC |
| 15 | Alte Zonennamen (Asia/Calcutta, Asia/Katmandu) | Vergleich zweier Namen schlägt fehl | Zonen nie per Name vergleichen |
| 16 | Tests nur in einer Gerätezone | Alles grün, beim Nutzer falsch | Tests mit mehreren `TZ` |

**Warum:** Zeitfehler sind still. Jeder sieht eine plausible Uhrzeit, nur nicht dieselbe. Bei Terminen kostet das
Geld (verpasste Stunde, Erstattung) und Vertrauen. Ein zweiter Umrechner weicht nur in seltenen Fällen ab, genau dort,
wo niemand testet. Deshalb eine Stelle, alle Fälle und ein Test, der sie findet.

---

## §35 Eine Quelle je Rolle: vor dem Schreiben suchen, nach dem Schreiben prüfen (Zeit, Doppeltes, Rolle)  [A/B]

> **Verbindlich ab 2026-12-01**, bestellt vom User im Projekt myLangSite. Anlass: in zwei Tagen sieben Anzeigen in der
> Gerätezone, zwei feste Rückfälle auf Berlin, vier Kopien „Profil → Zone“, sechs Umrechner, „vorbei?“ in der falschen
> Zone, drei Rollen-Verwechslungen (ein Konto mit zwei Rollen las das Profil der falschen Rolle). Jeder dieser Fehler
> hatte dieselbe Wurzel: **ein Wert oder eine Rolle wurde an einer zweiten Stelle neu bestimmt, statt aus der einen
> Quelle gelesen.** Gilt für jedes Projekt; §34 (Zeitzonen) und §33 (toter Code) bleiben daneben bestehen.

1. **Baustein-Register.** Der Steckbrief des Projekts hat eine Tabelle „Rolle → Datei/Funktion“: Zeit umrechnen,
   Zone des Lesers, Rolle bestimmen, Rolle → Sammlung, Datumsformat, Geld, Kennungen. **Vor** jeder neuen Funktion:
   Register lesen, dann im Graph oder per Suche nach dem Fachwort (`zone`, `role`, `cents` …) suchen. Gibt es die
   Rolle schon, wird sie benutzt, nie nachgebaut — auch nicht als „kleine Hilfsfunktion“. Gibt es sie nicht, ist die
   neue Datei die Quelle und bekommt ihre Zeile im Register.
2. **Kein Rückfall, der rät.** Keine feste Stadt (`|| 'Europe/Berlin'`), keine feste Rolle (`|| 'teacher'`), kein
   „auto“, das still die erste Rolle nimmt. Unbekannt bleibt unbekannt und wird an EINER Stelle aufgelöst.
3. **Die Rolle kommt aus einer Quelle** (Seite vor Tab vor Speicher), nie direkt aus `localStorage`. Wessen Profil
   gelesen wird, steht im Aufruf: Konto UND Rolle. Ein Konto mit zwei Rollen ist der Testfall, nicht die Ausnahme.
4. **Ein Wert trägt seine Rolle im Namen** (Werte-Rolle): `startUtcMs`, `wallTime`, `priceCents`, `dateFb`
   (Speicherformat), `tz` (IANA-Name). Eine Funktion, die eine Wanduhr nimmt, nimmt auch die Zone. Ein Wert wechselt
   seine Rolle (UTC → Wanduhr, Cent → Euro, Speicher- → Anzeigeformat) nur im Baustein dafür.
5. **Nach jeder Code-Änderung sucht ein Werkzeug, nicht das Gefühl:** `bin/code-wache.mjs` dieses Repos, eingebunden
   über den Pfad. Es läuft dreimal: als **Hook** nach jedem Edit/Write (meldet neue Funde der Datei sofort, Eintrag
   über `bin/hook-eintragen.mjs`), als **Wache im Prüfstand** (`--alle --streng`, einmal rot gewesen) und im
   **Audit nach jeder PD** (`--geaendert`). Ein neuer Fund wird **sofort behoben**, indem die Quelle benutzt wird.
   Nur ein geprüfter Fall kommt mit Grund in `code-wache.allow.txt`.
6. **Ratsche statt Großputz.** Der Altbestand steht in `code-wache.baseline.json` und wird nur kleiner. Wer eine
   Datei mit Altfunden ändert, behebt die Funde seiner Rolle gleich mit (Pfadfinder-Regel), soweit die Aufgabe das
   Risiko trägt; sonst notiert er sie. Die Baseline wird nur neu geschrieben, wenn Funde BEHOBEN wurden.
7. **Anschluss eines Projekts:** `code-wache.json` anlegen (Quellen je Rolle = Register, gewollte Spiegel
   Browser ↔ Server), erster Lauf, jede Regel stichprobenweise gegenprüfen, echte Fehler beheben, geprüfte Fälle in die
   Ausnahmen, Rest in die Baseline, Wache im Prüfstand, Hook. Ohne `code-wache.json` schweigt der Hook.

| Regel | Findet | Statt dessen |
|---|---|---|
| Z1 | `Intl`/`toLocale…` ohne `timeZone` | Formatierer mit der Zone des Lesers (§34 Nr. 3) |
| Z2 | `getHours`/`getDay`/`setHours` … (Gerätezone) | Zerlegen über den Zeit-Baustein (`msToWall` o. ä.) |
| Z3 | `new Date().toISOString().slice(0,10)` als „heute“ | „heute“ in der Profil-Zone aus dem Baustein |
| Z4 | `new Date(\`${d}T${t}\`)`, `new Date(j, m, t)` | Wanduhr + Zone → ms im Baustein |
| Z5 | feste Zone als Text | Rückfall-Regel des Bausteins (§34 Nr. 5) |
| Z6 | `formatToParts`, `getTimezoneOffset`, Stunden-Versatz | nur im Baustein |
| Z7 | Datumsformat von Hand (`-` ↔ `_`) | Format-Paar des Projekts |
| D1 | gleicher Funktionsname in mehreren Dateien | eine Quelle; dünne Weiterleitung zählt nicht |
| D2 | gleicher Körper (Namen umbenannt) | in die Quelle ziehen |
| D3 | kopierter Block ab 70 Token | Baustein bilden |
| D4 | Rollen-Paar (Name gleich bis auf die Rolle) über 30 % gleich; D1–D4 lesen auch `<script>` in HTML-Seiten | ein Baustein für beide Rollen, Unterschied als Einstellung |
| R1 | feste Rolle als Rückfall/Vorgabe | Rolle vorher an der einen Stelle klären |
| R2 | Rolle direkt aus dem Speicher | Rollen-Quelle des Projekts |
| R3 | `? 'teachers' : 'students'` von Hand | eine Funktion Rolle → Sammlung |
| F1 | Feldname in anderer Schreibweise als die Feldliste (`first_name`, Liste kennt `firstname`); Liste = Text-Werte aus `felderQuellen` | die Form der Liste; gleiche Schreibweise anderer Bedeutung mit Grund in die Ausnahmen |
| F2 | Feldliste selbst mit zwei Formen (`created_at` und `createdAt`) | eine Form je Bedeutung festlegen |
| G1 | Abfrage mit `limit(N)` (N > 1) ohne Weiterblättern (`startAfter` …) und ohne Vergleich `.size >= N` → Einträge über N verschwinden still (Beleg: Wallet-Verlauf endete nach 100) | „Mehr laden“, oder Hinweis „es gibt mehr“ (N + 1 lesen); gewollte Grenze (Stapel-Lauf, „die letzten 20“) mit Grund in die Ausnahmen. Im Browser zusätzlich ein Klicktest mit mehr Einträgen als eine Seite |
| V1 | Empfänger eines eigenen Ereignisses liest ein `detail`-Feld, das kein Sender schickt (Beleg: Empfänger las `blockedUserId`, gesendet wurde `blockedUid`) | Feldname des Senders; ein Sender je Ereignis (§37 Nr. 1) |
| V2 | eigenes Ereignis auf `window`/`document` wird empfangen, aber nirgends gesendet | toten Empfänger löschen oder Sender unter dem richtigen Namen |

Gewollte Doppel: Browser-Spiegel einer Server-Datei, die ein Test vergleicht (`spiegel` in der Konfiguration,
Kategorie S wie §33). Grenzen stehen im Werkzeug und in jedem Bericht: Muster ohne Datenfluss, Klone mit umbenannten
Namen (nicht sinngleiche Umschreibungen), R4 prüft nur das Lesen des Codes. Für Nicht-JS-Projekte ist nur D
sinnvoll (`endungen`), ungeprüft.

**Warum:** Ein zweiter Ort für dieselbe Entscheidung weicht nur in seltenen Fällen ab — genau dort, wo niemand
testet: eine andere Gerätezone, ein Konto mit zwei Rollen, die Nacht der Zeitumstellung. Ein Mensch findet diese
Stellen beim Lesen nicht zuverlässig; ein Werkzeug, das nach jeder Änderung von selbst läuft, findet sie in Sekunden.

---

## §36 Zeichen und Syntax: vor jedem Lauf geprüft, nach jedem Schreiben gemeldet; entfernte Zeilen werden gezählt  [A/B]

> **Verbindlich ab 2026-12-06**, bestellt vom User im Projekt myLangSite. Anlass: Der erste Lauf der zeichen-wache
> fand in myLangSite 42 Fehler, darunter drei, die CSS still abschalteten: eine `}` an der falschen Stelle legte
> rund 480 Zeilen CSS eine Woche lang in einen `@keyframes`-Block, ein Steuerzeichen `U+0001` und ein BOM mitten in
> der Datei machten je die nächste Regel unwirksam (seit Mai). Kein Test war rot, weil CSS keinen Fehler wirft. Dazu
> beim Bauen selbst: das Edit-Werkzeug schrieb die Escape-Schreibweise von U+FEFF als echtes unsichtbares Zeichen,
> ein Heredoc schluckte einen Backslash. Gilt für jedes Projekt, auch Java.

1. **Ein Werkzeug prüft, nicht das Auge:** `bin/zeichen-wache.mjs` dieses Repos, eingebunden über den Pfad, nie
   kopiert. Es findet: kaputtes oder doppelt kodiertes UTF-8 (Windows-1252, „ä“ als A-Tilde + Zeichen), BOM wo er
   bricht (JSON, Shell, YAML), `.ps1` mit Umlauten ohne BOM (PowerShell 5.1 liest ANSI), unsichtbare und
   Richtungs-Zeichen, Steuerzeichen, einzelnes CR, CRLF in Shell-Skripten, geschützte Leerzeichen und typografische
   Striche in Shell-Zeilen, Tabs in YAML — und Syntaxfehler: JS/MJS/CJS und `<script>` in HTML (fehlendes Komma,
   Klammer), JSON, CSS-Klammern (auch `<style>`; dazu Warnung bei einer Regel in einer Regel: eine fehlende } wird sonst von einer
   überzähligen weiter hinten unsichtbar ausgeglichen), Python, bash, PowerShell. Regeln und Grenzen stehen im Kopf des
   Werkzeugs. Selbstprobe: `--rot`.
2. **Vor jedem langen Lauf:** Prüfstand, Klicktest und Audit rufen die zeichen-wache **zuerst** (`--alle`, rund
   10 s) und starten bei einem Fehler nicht. Der Commit-Haken prüft die vorgemerkten Dateien (`--gestaged`, ihren vorgemerkten Inhalt, nicht den Arbeitsstand), die CI
   prüft alles. Ein Lauf, der nach 20 Minuten an einem Komma bricht, hat 20 Minuten nichts geprüft.
3. **Nach jedem Schreiben und vor jedem Befehl (Claude-Hooks, `bin/hook-eintragen.mjs`):**
   `--hook` nach jedem Edit/Write meldet Fehler der Datei sofort; `--hook-befehl` vor jedem Bash-/PowerShell-Aufruf
   führt einen Befehl mit kaputten Zeichen gar nicht erst aus (typografischer Strich als Option, typografische
   Anführungszeichen außerhalb von `"…"`, unsichtbare Zeichen, `C:\…` ohne Anführungszeichen in bash, `&&` in
   PowerShell 5.1). Gilt in jedem Ordner, ohne Zustimmung des Projekts. Auch grep-Muster laufen über diesen Weg.
4. **Unsichtbare Zeichen im Code nur als Escape** (`\u` + vier Hex-Ziffern), nie roh. Wer mit einem Skript
   Backslashes schreibt, legt das Skript per Write-Werkzeug als Datei an (kein Heredoc) und prüft das Ergebnis mit der
   zeichen-wache. Das Edit-Werkzeug nicht für Text mit Escape-Folgen benutzen. Ein Skript, das Text einfügt, nimmt
   `split(marke).join(neu)` oder eine Ersatz-Funktion, nie `replace(marke, text)`: `$'` und `$&` im Text sind dort
   Sonderzeichen (beim Bauen dieser Regel fügte `$'\r'` den halben Dateirest ein zweites Mal ein).
5. **Ein Zeichenfehler in CSS ist ein Verhaltensfehler.** Die Regel danach greift nicht. Beim Beheben zuerst prüfen,
   ob die Regel je wirkte (im Browser, nicht durch Lesen): Wiederbeleben ändert das Aussehen. Hat der User das heutige
   Aussehen gesehen und nicht beanstandet, wird die nie wirksame Regel entfernt statt wiederbelebt — Wiederbeleben ist
   eine UI-Änderung (Mockup, §22 des Projekts). Wirkte sie bis zum Fehler, wird der Zustand davor hergestellt.
6. **Ausnahmen** nur mit Grund in `zeichen-wache.allow.txt` (Archiv, erzeugte Dateien, absichtliche Beispiele).
   Warnungen (BOM in HTML/JS/CSS, gemischte Zeilenenden) brechen nichts und bleiben sichtbar.
7. **Entfernter Code wird gezählt und gemeldet.** Jede Antwort, in der Code gelöscht wurde, nennt die Zahl der
   entfernten Zeilen (je Datei, wenn es mehrere sind), auch bei Totcode, Doppeln und Zeichenfehlern. Gemessen wird,
   nicht geschätzt: `git diff --numstat` (Spalte „gelöscht“) oder der Bericht des Löschskripts. Die Zahl steht auch in
   der progress-Datei und in der Commit-Nachricht. Ersetzte Zeilen zählen als entfernt und neu; „netto“ allein genügt
   nicht. Grund: Der User will sehen, wie viel verschwindet — eine Löschung ohne Zahl wirkt kleiner, als sie ist.

**Warum:** Zeichenfehler sind billig zu finden und teuer zu suchen: Die Meldung erscheint weit weg von der Ursache
(„Unexpected token“ in einer anderen Datei, `$'\r': command not found`, eine Regel, die einfach nicht greift). Ein
Werkzeug, das vorher läuft, nennt Datei:Zeile:Spalte, bevor jemand sucht.

---

## §37 Verträge zwischen Teilen: Ereignisse, Felder, Seiten-Paare, Zuhörer, Konsole, Rollen, große Daten  [A/B]

> **Verbindlich ab 2026-12-12**, bestellt vom User im Projekt myLangSite: *„… später soll das in die universellen
> Guidelines übernommen werden, sodass jedes Projekt denselben Audit hat und dort solche Fehler nicht auch auftreten
> können.“* Anlass: Die Audits vom 08. bis 12.12. fanden über hundert Fehler in acht Bereichen. Fast alle saßen nicht
> IN einem Teil, sondern ZWISCHEN zwei Teilen: ein Ereignis mit anderem Feldnamen als sein Empfänger (ein gesperrter
> Chat schloss nie), eine Schüler-Seite zu 94 % gleich der Lehrer-Seite, aber nur eine repariert, ein Filter mit acht
> Zuhörern nach dem dritten Neuzeichnen, eine Wallet-Seite, die abgemeldet ewig lud, ein Verlauf, der nach 100 Einträgen
> still endete. Kein Logiktest war rot, weil jedes Teil allein richtig war.

**Die 9 Fehlerarten** (Fehlerkatalog Modul `TEILE`, `universal/audit/katalog-1.mjs`, mit Erkennen/Vermeiden/Prüfen):

| Art | Katalog | Kurz |
|---|---|---|
| VERTRAG | TEILE-01 | Sender und Empfänger nennen dasselbe Feld verschieden |
| KOPIE | TEILE-02 | Fassung je Rolle läuft auseinander |
| LEERAUFRUF | TEILE-03 | gelöschte Funktion wird aufgerufen, ein Fangblock verschluckt es |
| SCHEINTOT | TEILE-04 | toter Code, den ein gleicher Name anderswo lebendig wirken lässt |
| ZUHOERER | TEILE-05 | Neuzeichnen bindet Zuhörer erneut |
| ROLLE | TEILE-06 | Rolle aus zwei Quellen oder Seite ohne Rollen-Prüfung |
| GRENZE | TEILE-07 | Liste endet still bei N, Zustand ohne Anzeige |
| WETTLAUF | TEILE-08 | alte Antwort überschreibt neue, Laden nacheinander |
| TEXT | TEILE-09 | fester Text in einer Sprache, veralteter Kommentar |

Die Kürzel T1–T10 (§33) und Z/D/R (§35) bleiben; die Arten ordnen sie ein (T10 = LEERAUFRUF, D4 = KOPIE, R = ROLLE).

1. **Ereignis-Vertrag.** Je eigenes Ereignis gibt es EINEN Sender oder eine Sende-Funktion. Empfänger lesen nur
   Felder, die der Sender schickt. Werkzeug: code-wache V1 (Empfänger liest Feld, das kein Sender schickt), V2
   (Ereignis ohne Sender). Ein gebrochener Vertrag bekommt dazu einen Klicktest, der die Wirkung beim Empfänger prüft.
2. **Feldnamen-Vertrag.** Gelesene Daten-Felder haben die Schreibweise der Feldliste des Projekts. Werkzeug: code-wache
   F1/F2 (`felderQuellen` in `code-wache.json`).
3. **Seiten-Paare.** Zwei Seiten oder Dateien, deren Namen sich nur in der Rolle unterscheiden, sind höchstens 30 %
   gleich; sonst ein Baustein, der Unterschied als Einstellung. Werkzeug: code-wache D4, liest auch `<script>` in HTML.
4. **Zuhörer einmal.** Was neu gezeichnet wird, bindet nicht neu: einmal am festen Elternteil binden oder vorher
   abhängen. Prüfung im Browser: ein Startskript in jedem Klicktest zählt Zuhörer je Element und Ereignis; ein zweiter
   mit gleichem Quelltext ohne Abhängen macht den Ablauf rot.
5. **Konsole sauber.** Jeder Klicktest ist rot bei Seitenfehler, `TypeError`, `ReferenceError`, „is not a function“,
   auch wenn ein Fangblock ihn nur als Warnung ausgibt. Geduldete Meldungen stehen mit Grund in einer Altlasten-Liste,
   die nur kleiner wird. Ein Fangblock um einen Aufruf meldet Programmfehler laut (TEILE-03).
6. **Rollen-Matrix.** Jede Seite mit Anmeldung × jede Rolle × **Konto mit zwei Rollen** × **abgemeldet** hat ein
   erwartetes Ergebnis: Inhalt, Hinweis oder Umleitung. Nie ein Ladekreis über 10 s. Betrag oder Name im Kopf = Wert
   der Seite. Ausnahmen in der Matrix mit Grund und Ziel. Die Rolle kommt aus der einen Quelle (§35 Nr. 3).
7. **Große Testdaten.** Jede Liste hat einen Klicktest mit mehr Einträgen als eine Seite fasst (Saat z. B. 150).
   Erwartet: alle Einträge nach dem Nachladen, oder ein sichtbarer Hinweis „es gibt mehr“. Werkzeug: code-wache G1.
8. **Letzte Antwort zeichnet.** Wer nach einem Warten zeichnet, prüft, ob seine Anfrage noch die jüngste ist
   (laufende Nummer, Abbrechen). Unabhängiges lädt gleichzeitig. Prüfung: Klicktests mit zufällig verzögerten Antworten.
9. **Jeder Fund bekommt seine Art und seinen Test.** Ein behobener Fehler nennt seine Art (Tabelle oben) und die
   Prüfung, die ihn künftig findet. Fehlt sie, wird sie gebaut und war einmal rot gegen den alten Fehler
   (PRÜFSTAND §S1). Die Prüfung gehört in das allgemeine Werkzeug (code-wache), wenn sie ohne Browser geht; sonst in
   die Klicktest-Bibliothek des Projekts und als Satz hierher.
10. **Audit nach Bereichen.** Ein großes Audit läuft je Bereich (z. B. Chat, Kalender, Dialoge, Profil, Buchung,
    Seitenschutz, Übersicht, Verwaltung): zuerst die Werkzeuge oben, dann Lesen nur für den Rest, Prüfliste = die 9
    Arten, immer mit Doppelrolle und abgemeldet. Gelöschte Zeilen und Doppel werden vorher/nachher gezählt.
11. **Querschnitt ganz, nicht nur berührt** (seit 2026-12-12). Die Browser-Prüfungen aus Nr. 4 bis 7 (Rollen-Matrix,
    große Daten; Konsole und Zuhörer laufen darin mit) laufen am Ende jeder PD mit Browser-Code vollständig, auch wenn
    die PD sie nicht berührt. Ohne CI für den Browser laufen sie sonst nie von selbst. Die Werkzeuge ohne Browser
    laufen im Prüfstand und in der CI; dort mit eigener Ausgabe, nie still übersprungen (PRÜFSTAND §S6).

**Grenzen:** Die Werkzeuge sehen Muster, keinen Datenfluss. Feldnamen, die erst zur Laufzeit entstehen, und Seiten,
die kein Klicktest besucht, bleiben unsichtbar. Darum bleibt das Lesen je Bereich. **Noch ohne Werkzeug:** der Vertrag
zwischen Browser und Server, also die Daten-Felder eines Aufrufs (z. B. `httpsCallable(…)({ bookingId })` gegen
`request.data.booking_id`) und die Felder, die eine Datenbank-Regel erwartet. Heute deckt das nur ein Klicktest des
Ablaufs ab; im Audit werden diese Paare je berührtem Aufruf von Hand nebeneinandergelegt.

**Warum:** Ein Fehler zwischen zwei Teilen fällt keinem der beiden Teile auf. Er zeigt sich nur, wenn beide zusammen
laufen, mit einer zweiten Rolle, ohne Anmeldung oder mit mehr Daten als beim Entwickeln. Genau diese Fälle testet
niemand von Hand.

---

## §38 Fehlermuster werden Prüfungen: nach jedem Fehlertag einmal zurückschauen  [A/B]

> **Verbindlich ab 2026-12-16**, bestellt vom User in einem Web-Projekt: *„Die Fehler der letzten 24 h nach MUSTERN
> durchsuchen. Je Muster eine automatische Prüfung bauen, die den Fehler künftig verhindert.“* Anlass: an einem Tag
> neun Fehler, keiner davon in einem Logiktest sichtbar. Die Auswertung fand acht Muster; drei davon lagen schon an
> weiteren Stellen, die noch niemand bemerkt hatte (ein Sprung-Fehler an fünf Stellen, drei weitere Tippfehler mit
> doppelter Vorsilbe, 64 Einträge mit kopierter Übersetzung).

**Ablauf.** Nach einem Tag mit mehreren behobenen Fehlern (oder auf Zuruf): Fehler aus progress, Befund-Register und
Git-Verlauf sammeln, nach Mustern ordnen (nicht nach Datei), je Muster eine Prüfung bauen, einmal rot gegen den alten
Stand (PRÜFSTAND §S1), dann über das GANZE Projekt laufen lassen. Neue Funde derselben Art sind der eigentliche Gewinn:
sie werden behoben oder als Altbestand mit Ratsche geführt. Jede Prüfung bekommt ihre Art (Tabelle §37 oder Katalog).

**Die Muster vom 2026-12-16** (Katalog in `universal/audit/`; ohne Browser in der code-wache, sonst je Projekt):

| Muster | Katalog | Prüfung |
|---|---|---|
| Seite lädt die eigene Datei einer anderen Seite; deren Umbau bricht sie still | TEILE-10 | code-wache **B1** |
| Datei auf vielen Seiten deklariert Schrift-/Animationsnamen, den andere Dateien schon nennen | TEILE-11 | code-wache **B2** (`cssNamenQuellen` für gewollte Quellen) |
| Lader ruft Wartende nur bei Erfolg (onload ohne onerror) | TEILE-12 | code-wache **L1** |
| Gruppieren nimmt an, Zusammengehöriges stehe nebeneinander; Kopf ohne Daten | TEILE-13 | Test mit echten Daten: jeder Eintrag einmal, eine Gruppe je Schlüssel, neuer Eintrag erscheint |
| Sprungziel (#anker, scrollIntoView) unter haftender Kopfleiste | WEBUI-07 | Browser-Test: Ziel-Oberkante ≥ Unterkante der Leiste; Lösung `scroll-padding-top` an einer Stelle |
| Massendaten (von Hand, Skript, Sprachmodell) ohne Plausibilität | DATEN-10 | Datenprüfung: Übersetzung = Quelle, Sprachen gleich, Platzhalter, Ableitung passt nicht zum Stamm |
| Benutzter Sprachschlüssel fehlt; zwei Seiten tragen denselben Titel | SPRACHE-01/-05 | Prüfung der fertigen Sprachtabelle (im Programm geladen, nicht als Text gesucht) |
| Commits, die am lokalen Hook vorbeigehen (Online-Editor, Web-Oberfläche) | — | dieselben Prüfungen ohne Browser in der CI bei jedem Push |

**Regeln dazu.**
1. **Eine Prüfung findet die Art, nicht den Einzelfall.** Sie läuft über alle Seiten oder alle Daten, nicht nur über
   die Stelle des Fehlers. Ein Fall, der nur einmal vorkam und keine Art hat, bekommt keine eigene Prüfung (Grund im
   progress).
2. **Altbestand als Ratsche.** Was die neue Prüfung beim Einführen findet und nicht sofort behoben wird, steht in einer
   Baseline, die nur kleiner wird; Ausnahmen nur mit Grund. Neue Funde sind rot. Eine neue Regel im GETEILTEN
   Werkzeug (code-wache) wird in jedem Projekt mit dessen Konfiguration im selben Zug nachgezogen: Werkzeug-Pin der CI
   und Baseline, sonst ist dort der nächste Push rot (Beleg 2026-12-16: pre-push eines anderen Projekts blockiert).
3. **Gilt auch für Commits ohne Hook.** Schreibt ein Online-Editor oder ein Dienst direkt ins Repo, laufen die
   Prüfungen ohne Browser in der CI. Eine lokale Prüfung, die solche Commits nie sieht, ist eine stille Grenze (§37).
4. **Konfiguration vor Code.** Braucht neuer Server-Code eine neue Umgebungsvariable, wird sie gesetzt, bevor der Code
   ausgeliefert wird. Steht in der progress-Datei der PD als eigener Schritt.
5. **Fachwissen prüft keine Maschine.** Was ein Sprachmodell an Inhalt erzeugt (Übersetzungen, Fachbegriffe,
   Wortformen), bekommt eine Stichprobe durch den User als Klicktest-Zeile. Die Datenprüfung findet nur Formfehler.

**Warum:** Ein behobener Fehler ohne Prüfung kommt an anderer Stelle wieder. Die Muster-Auswertung kostet eine
Sitzung und fand hier mehr unbemerkte Fehler als die ursprünglichen neun.

---

## §39 Kein Flackern beim Laden: das CSS ist da, bevor der Inhalt erscheint  [A/B]

> **Verbindlich ab 2026-12-16**, bestellt vom User im Projekt German: *„Auf manchen Webseiten kann es passieren, dass
> wenn sie geöffnet bzw. neu geladen werden, Glitches entstehen, weil das CSS höchstwahrscheinlich noch nicht geladen
> ist, bevor der Inhalt angezeigt wird. Sowas sieht relativ unprofessionell aus. … Das passiert nicht nur in diesem
> Projekt.“* Befund dort (Werkzeug unten, 76 Seiten): rund 300 Funde aus nur fünf Quellen. Module bauten ihre Knöpfe
> (Seiten-Pille, Scroll-Knopf, Übersetzungs-Stapel) und hängten ERST DANACH ihr CSS per Skript ein; ein Modul lud eine
> CSS-Datei per `createElement('link')` nach, auch auf Seiten, die sie schon statisch hatten. Nebenbei: ein
> `display:none` für ein Lösungs-Symbol kam ebenfalls per Skript, das Symbol blitzte beim Laden kurz auf.

**Begriff:** **FOUC** — *Flash of Unstyled Content*: Inhalt erscheint einen Moment ohne sein CSS. Verwandt: **FOUT/FOIT**
(Text in Ersatzschrift bzw. unsichtbar, bis die Webschrift da ist) und **Layout Shift** beim Laden (§27, CLS).

**Warum es passiert (die Mechanik).** Der Browser zeichnet das erste Bild erst, wenn alle `<link rel="stylesheet">`
geladen sind, die der Parser **im `<head>`** gefunden hat — sie sind *render-blocking*. Alles andere blockiert NICHT:
ein per Skript eingefügtes `<link>` oder `<style>`, ein `<link>` im `<body>`, `media="print" onload=…`, `preload`
mit `onload`. Was ein Skript baut, bevor sein CSS da ist, wird mindestens ein Bild lang ohne CSS gezeichnet. Das gilt
auch, wenn das CSS „gleich danach“ kommt: Auf einer schnellen Leitung sieht man es selten, auf dem Telefon immer.

**Die Regeln — von der ersten Zeile an:**
1. **CSS als Datei, verlinkt im `<head>`.** Jede Seite verlinkt jedes CSS, das sie beim ersten Bild braucht, als
   `<link rel="stylesheet">` im `<head>` — auch das CSS von Modulen, die ihre Oberfläche selbst bauen (Knöpfe, Leisten,
   Pillen, Dialog-Rahmen, die sofort sichtbar sind). Ein Modul hängt **kein** CSS für sichtbare Teile zur Laufzeit ein.
   Laufzeit-CSS ist nur erlaubt für etwas, das erst nach einer Handlung erscheint (Dialog öffnen) und das CSS vor dem
   Zeigen eingehängt ist.
2. **Modul und CSS sind ein Paar, und das Paar wird geprüft.** Lädt eine Seite das Skript, steht das CSS im `<head>`.
   Das Projekt führt die Paare in einer Liste (`fouc-wache.json`), die Prüfung meldet jede Seite, der das CSS fehlt.
   Ohne Build-Schritt ist das die Antwort auf „das Modul soll sich doch selbst stylen“: die Seite verlinkt, das Werkzeug
   wacht. Mit Build-Schritt importiert das Modul sein CSS, und der Build legt es in den `<head>`.
3. **Kein `@import`-Wasserfall, kein `<link>` im `<body>`, kein „asynchrones CSS“ ohne kritisches CSS.** `@import`
   lädt erst nach der ersten Datei (späteres erstes Bild); jede Datei als eigener `<link>`. Wer CSS absichtlich
   nicht blockierend lädt (Leistung), legt das CSS für den ersten Bildschirm inline in den `<head>` (*critical CSS*).
4. **Zustand vor dem ersten Bild.** Gespeicherte Einstellungen, die das Aussehen bestimmen (Dunkel-Modus, Sprache,
   Ansicht, ein-/ausgeblendete Spalten), werden gesetzt, BEVOR gezeichnet wird: ein kleines, synchrones Skript als
   erstes Kind von `<body>` (oder im `<head>` an `<html>`) liest `localStorage` und setzt die Klassen. Nie erst bei
   `DOMContentLoaded` oder nach einem `fetch` — sonst erscheint die Seite im Standard-Zustand und schaltet dann um.
   Kommt der Zustand vom Server, gilt die zuletzt gespeicherte Kopie (Cache) für das erste Bild.
5. **Platz vor dem Laden reservieren (§27 Nr. 3).** Was ein Skript später einschiebt (Leisten, Seiten-Navigation,
   Hinweise), hat seine Höhe schon im CSS (`min-height`) oder erscheint als Überlagerung (`position: fixed`).
6. **Schriften:** `font-display: swap` (oder `optional`) an jedem `@font-face`; Google Fonts mit `&display=swap`;
   die Schrift des ersten Bildschirms mit `<link rel="preload" as="font" crossorigin>`.
7. **„Seite verstecken, bis alles da ist“ ist die letzte Wahl.** `body{visibility:hidden}` bis ein Skript fertig ist
   tauscht Flackern gegen eine leere Seite und hängt am Skript; wenn überhaupt, dann nur mit festem Zeitlimit im CSS
   (Animation, die nach höchstens 3 s sichtbar macht), nie für die Navigation oben und nur in der Form von Nr. 9.
8. **Keine Rohfassung, die ein Skript dann ersetzt** (User German 2026-12-17: *„eine Tabelle, die kein CSS hat … breite,
   den gesamten Bildschirm einnehmende Tabelle, die nach ca. einer Sekunde in die richtige Darstellung übergeht“*).
   Baut ein Skript aus HTML-Bausteinen die eigentliche Ansicht (Blätter, Karten, Tabs) und entfernt die Bausteine danach,
   sind die Bausteine bis dahin zu sehen, roh und in falscher Breite. Der CLS-Wert sieht das nicht (nichts wird
   verschoben, alles ausgetauscht). Antwort: die Bausteine per CSS verbergen (`display:none` für genau diesen Teil, nicht
   die Seite), mit Zeitlimit nach Nr. 7, falls das Skript ausfällt. Das Skript darf an den verborgenen Bausteinen keine
   Maße lesen. Ein absichtlicher Lade-Hinweis („Lade …“) trägt `data-fouc-platzhalter`.
9. **Was zu sehen ist, wandert nicht** (User German 2026-12-17/18: *„Tabellen springen/komisch in den Übungen“*).
   Ein Titel, ein Blatt, eine Tabelle oder ein Knopf, der schon gezeichnet ist, steht danach ohne Eingabe nicht
   woanders. Typische Ursache: mehrere Module entscheiden unabhängig und nacheinander über die Lage (Seitenleiste
   rechts schiebt den Inhalt, Bedienleiste links schiebt ihn zurück, eine Einstellung aus einer Datei kommt nach
   2 s). Gemessen 2026-12-18: das A4-Blatt rückte 62 px, auf drei Seiten 220 px hin und zurück, Knöpfe 190 px.
   Chromes CLS-Zahl gewichtete den 62-px-Ruck mit 0,03 und meldete ihn nur als Warnung: deshalb misst die Prüfung
   die Lage des Sichtbaren selbst. Antworten in dieser Reihenfolge:
   a) Zustand und Platz vor dem ersten Bild (Nr. 4, 5).
   b) Leisten, die später kommen, überlagern (`position: fixed`) statt den Inhalt zu schieben — eine Design-Frage,
      also mit dem User.
   c) **Erst fertig, dann zeigen**, wenn a) und b) nicht gehen, weil die Lage nur mit einer Kopie der Logik
      vorherzusagen wäre: alles unter der Navigation (`body > :not(<navbar>)`) mit `visibility:hidden` UND
      `opacity:0` verbergen (ein Kind kann `visibility` wieder auf `visible` setzen, `opacity` des Vorfahren nicht),
      `pointer-events:none`, Zeitlimit als CSS-Animation (≤ 3 s). Ein Skript setzt eine Klasse an `<html>`, sobald
      die Seite RUHIG ist (z. B. 150 ms ohne Änderung an Klassen/Stil von `<html>`/`<body>` und am Inhalt) und die
      Daten, die die Ansicht bestimmen, da sind; eigene Obergrenze (≤ 2,5 s). Die Navigation oben bleibt sichtbar
      und darf sich dabei selbst nicht bewegen (Schrift vorladen, Nr. 6). Vorlage: German `js/seite-bereit.js` +
      `css/seite-bereit.css`.
   Wer eine Lage-Klasse spät setzt, prüft danach mit dem Browser-Lauf, ob etwas Sichtbares rückt.

**Prüfung:** `node <guidelines>/bin/fouc-wache.mjs` (Quelltext, schnell, im Commit-Hook und in der CI) und
`… --browser` (lädt jede Seite in Chrome ohne Fenster, frisches Profil, künstliche Netz-Verzögerung, misst: spät
eintreffende Stylesheets und `<style>`, die sichtbare Elemente treffen; Layout-Sprünge beim Laden mit Quelle;
Klassenwechsel an `<html>`/`<body>` nach dem ersten Bild; Regel B-ROH: große Elemente aus dem HTML, die schon
zu sehen waren und dann entfernt wurden; Regel B-WANDERT (Nr. 9): Titel, Tabellen, Blätter, Knöpfe und Kinder des
`<body>`, die schon zu sehen waren und danach um 8 px oder mehr woanders stehen — gemessen wird, was sichtbar ist
(`checkVisibility` mit `opacity`/`visibility` der Vorfahren), nicht die CLS-Zahl). Projekt-Paare (Regel Q-PAAR) in `<root>/fouc-wache.json`,
fehlende `<link>` trägt `--reparieren --schreiben` nach (vorher Trockenlauf). Altbestand als Ratsche
(`fouc-wache.baseline.json`, §38 Nr. 2), Ausnahmen mit Grund (`fouc-wache.allow.txt`). Selbstprobe: `--rot`.
Der Browser-Teil läuft nach jeder PD, die Seiten oder geteilte Module ändert, und im Audit (Modul WEBUI).

**Warum:** Das erste Bild ist der erste Eindruck. Ein Knopf, der einen Moment als grauer Standard-Knopf dasteht, oder
eine Spalte, die erst erscheint und dann verschwindet, wirkt kaputt, auch wenn danach alles stimmt. Vorbeugen kostet
eine `<link>`-Zeile; ein Flackern im Nachhinein zu finden kostet Stunden, weil es auf dem eigenen schnellen Rechner
kaum zu sehen ist.

---

## §40 Was sichtbar sein soll, ist ganz sichtbar: im Bild, nicht verdeckt, Text auf seinem Hintergrund  [A/B]

> **Verbindlich ab 2026-12-18**, bestellt vom User im Projekt German: *„Die Legende wird jetzt häufig außerhalb des
> Bildschirms angezeigt … und sie wird auch von der Seitenleiste für die Übungen überlagert. Das darf nicht passieren.
> Elemente müssen immer sichtbar sein, wenn sie sichtbar sein sollen. Da mal einen Test einführen, der die komplette
> App, diese und auch die anderen Apps prüft.“* und *„die dunkle Hinterlegung reicht nicht aus, um den Text vollständig
> zu hinterlegen“*. Befund dort: ein Feld öffnete mit `right: 0` an einem Knopf, der inzwischen links am Rand saß
> (108 px aus dem Bild, unter dem ☰-Knopf); Tipps erbten `white-space: nowrap` vom Knopf, der weiße Text lief bis
> 317 px über den dunklen Kasten. Beim Bau der Prüfung: die Sprachkarte der Navbar lag hinter einem runden FAB.

**Die Regeln — von der ersten Zeile an:**
1. **Aufklappendes wird am Bildschirm ausgerichtet, nicht nur am Knopf.** Menü, Legende, Tipp, Auswahl-Karte: nach dem
   Öffnen messen und in den Bildschirm schieben (mindestens 8 px Rand), Breite höchstens Bildschirm minus Rand. Die
   Richtung folgt dem Platz (Knopf links → nach rechts öffnen). `100vw` ist am Telefon nicht der Bildschirm, wenn die
   Seite breiter angelegt ist (A4-Blätter): mit `document.documentElement.clientWidth` rechnen.
2. **Ein Tipp bricht um.** Jeder Tipp/Hinweis-Kasten setzt `white-space: normal` selbst (Knöpfe setzen oft `nowrap`,
   das wird vererbt), hat eine Höchstbreite und wächst in der Höhe mit. Text steht nie außerhalb seines Hintergrunds.
3. **Ebenen sind geplant.** Was über anderem aufklappt, liegt über ALLEM in seiner Nähe, auch ohne Maus und Fokus: die
   Leiste hebt sich mit einer Klasse, solange ihr Menü offen ist (nicht nur per `:hover`/`:focus-within`). Die
   z-index-Stufen des Projekts stehen an einer Stelle (Kommentar oder Variablen), neue Ebenen ordnen sich dort ein.
4. **Feste Bedienteile überlappen sich nicht.** Feste Knöpfe, Leisten, Griffe einer Seitenleiste: auf Rechner UND
   Telefon so verteilt, dass keiner einen anderen verdeckt — auch nicht, wenn ein Feld daneben aufklappt.
5. **Ganz draußen ist erlaubt, halb draußen nicht.** Eine zugeklappte Schublade darf ganz außerhalb liegen; was
   teilweise hineinragt, gilt als sichtbar gemeint und muss ganz hinein.

**Prüfung:** `node <guidelines>/bin/sicht-wache.mjs` im Projekt-Root (Chrome ohne Fenster, jede Seite auf Rechner
1280×900 und Telefon 390×844). Geprüft wird die Bedienoberfläche: alles in festen/haftenden Elementen, jeder Tipp
(sichtbar gemacht wie beim Zeigen mit der Maus) und alles, was ein Knopf mit `aria-expanded` öffnet (einmal geklickt,
geprüft, wieder zu; Links werden dabei nicht verlassen). Regeln: **S-RAUS** (ragt über den Bildschirmrand), **S-VERDECKT**
(2 von 15 Messpunkten eines Knopfs oder Texts gehören einem fremden Baustein darüber), **S-TEXT** (Text steht außerhalb
des eigenen Hintergrunds). Altbestand als Ratsche (`sicht-wache.baseline.json`, §38 Nr. 2), Ausnahmen mit Grund
(`sicht-wache.allow.txt`), Selbstprobe `--rot`. Ein Menü ohne `aria-expanded` öffnet die Prüfung nicht: Aufklappendes
trägt deshalb `aria-expanded` (das braucht auch der Screenreader). Läuft nach jeder PD, die Oberfläche oder geteilte
Module ändert, und im Audit (Modul WEBUI). Gemeinsamer Baustein mit fouc-wache: `bin/_seiten-browser.mjs`.

## §41 Datenbank-Regeln haben eine Rechengrenze: Reserve messen, bevor eine Prüfung dazukommt  [B]

> **Verbindlich ab 2026-12-22**, aus dem Projekt myLangSite (PD Katalog-Luecken [17/17]). Dort bekam jede Schreibregel
> eine Prüfung von Art und Länge je Feld. Die erste Fassung prüfte bei jedem Ändern alle Felder: „Schüler bestätigt
> die Stunde“ riss die Grenze und wurde abgelehnt. Gemessen blieben beim Anlegen einer Buchung rund 18 Einheiten Platz.

**Die Grenze:** Firestore wertet je Anfrage höchstens **1000 Ausdrücke** aus (dazu höchstens 10 bzw. 20 `get()`/
`exists()`). Darüber wird die Anfrage **abgelehnt** — mit derselben Meldung wie ein Verbot. Kein Test mit kleinen
Daten merkt das: ein Stapel mit sechs Terminen und Spiegeln kostet ein Vielfaches eines einzelnen.

**Die Regeln:**
1. **Vor einer neuen Prüfung messen**, wenn die Regel schon viel prüft (Felder je Art, Listen, `get()`). Gemessen wird
   mit echten, gültigen Vorgängen — auch dem größten (Stapel, Admin ohne Abkürzung, längste Liste).
2. **Messen heißt:** im Emulator eine Füllung aus n gleichen Ausdrücken (`true == true &&`) vor die Bedingung setzen und
   das größte n suchen, bei dem der Vorgang noch erlaubt ist (Halbierung). Das ist die **Reserve**.
3. **Mindestreserve** festlegen (Vorschlag 10). Darunter ist die Regel voll: erst Platz schaffen, dann erweitern.
4. **Platz schaffen:** mehrere Prüfungen zu einer zusammenfassen; beim Ändern nur die geänderten Felder prüfen
   (`diff().affectedKeys()`); billige Prüfungen vor teure stellen (`&&` bricht früh ab); Texte aneinanderhängen und
   einmal messen.
5. Die Messung ist ein Werkzeug des Projekts, kein Test in jedem Lauf (sie dauert rund eine bis zwei Minuten).
   Ihr Ergebnis steht in der progress-Datei der PD, die die Regel ändert. Katalog: FIREBASE-07.

**Vorlage:** myLangSite `bin/regeln-reserve.mjs` (vier Emulator-Projekte nebeneinander, Logiktest ohne Emulator).

## §42 Test-Einträge bei fremden Diensten: anlegen, prüfen, sofort löschen, ohne Rückfrage  [B]

> Bestellt vom User am 2026-12-25 (myLangSite): auf die Frage, ob Claude bei Mailgun eine Test-Weiterleitung anlegen und
> gleich wieder löschen darf: „Ja, immer. Bitte in spezifische Guidelines und universelle Guidelines einfügen.“

Lässt sich eine offene Frage (Tarif, Recht, Verhalten einer Schnittstelle) nur am Dienst selbst klären, legt Claude dort einen
Test-Eintrag an und löscht ihn im selben Lauf wieder. Dafür wird nicht gefragt. Alle Bedingungen gelten zusammen:

1. **Umkehrbar:** nur etwas Neues, das der Lauf selbst anlegt. Bestehende Einträge werden nie geändert oder gelöscht.
2. **Wirkungslos für andere:** erfundene Adresse oder Kennung, möglichst eine Aktion, die nichts tut; keine Mail an echte
   Personen, keine Kosten, kein echtes Geld, kein Umschalten von DNS, Tarif oder Zugangsrechten.
3. **Erkennbar:** Name oder Beschreibung sagt „Test, wird sofort gelöscht“.
4. **Nachgezählt:** gelöscht wird über die eigene Kennung, danach zeigt eine Liste, dass nichts übrig ist. Bleibt etwas stehen,
   wird es dem User gemeldet.
5. **Schlüssel** werden nie ausgegeben. Ergebnis und Löschung stehen in der progress-Datei.

Die echte Umstellung eines Dienstes bleibt eine eigene Freigabe. Sperren von Claude Code gelten weiter.
Beleg: Mailgun-Route (match_recipient auf eine erfundene Adresse, Aktion stop()) angelegt 200, gelöscht 200, danach 0 Routen;
Angaben im Netz zum Tarif hatten sich widersprochen.

---

## §43 Eine Handlung gilt dem, was beim Klick offen war  [A/B]

> **Verbindlich ab 2027-01-02**, bestellt vom User: *„die Lehren aus den jetzt behobenen Fehlern … in die allgemeinen und
> app-spezifischen Guidelines aufnehmen“*. Anlass: Ein Audit über Chat, Kalender, Startseite und Anmelden fand 16 Fehler. Die drei
> schweren hatten dieselbe Ursache: Der Code wartete auf das Netz und las erst danach, für wen die Handlung gilt. Eine private
> Nachricht ging so an die falsche Person, eine Buchung nur an eine von zweien.

1. **Ziel zuerst festhalten** (GLEICH-10). Wer sendet, hochlädt, bucht oder löscht, legt Empfänger, Woche und Auswahl beim Klick in
   feste Variablen und reicht sie weiter. Nach einem `await` wird dafür nie ein gemeinsames „gerade offen“ gelesen, auch nicht in
   Schleifen über mehrere Dateien.
2. **Nach dem Warten: speichern ja, zeichnen nur bei Gleichheit** (ZUSTAND-07). Die Handlung läuft für ihr altes Ziel zu Ende. Anzeige,
   Kopfzeile, Zwischenspeicher und „gerade offen“ ändert sie nur, wenn noch dasselbe offen ist.
3. **„Fertig“ sagt, wofür.** Ein Merkmal wie `ready = true` reicht nicht, wenn sich die Auswahl ändern kann. Es trägt den Schlüssel der
   Auswahl, für die es gilt (`readyFor === schlüssel`).
4. **„Lädt schon“ vergisst nichts** (GLEICH-11). Kommt während des Ladens eine Änderung, wird sie gemerkt und danach einmal neu geladen.
5. **Zustand gehört zu seinem Fall** (ZUSTAND-11, ZUSTAND-10). Entwurf, Bearbeiten-Modus und Auswahl hängen an einer Kennung. Der
   Wechsel läuft durch EINE Stelle: sichern, leeren, laden. Ändert sich die obere Auswahl, wird die abhängige geleert.
6. **Ein Nein ist kein Ausfall** (FEHLER-09). Der Ersatzweg läuft nur, wenn der erste Weg nicht antwortet oder kaputt ist. Grenze, Sperre
   und fehlendes Recht werden gezeigt, mit eigenem Text.
7. **Codes speichern, Sätze anzeigen** (SPRACHE-06). Verglichen, gemerkt und übertragen werden feste Codes, nie übersetzter Text.
8. **Jede Angabe im Link hat einen Leser** (TEILE-14). Ein frischer Klick gewinnt gegen einen gemerkten alten Rückweg.
9. **Neuzeichnen behält Eingaben** (WEBUI-10), auch beim Sprachwechsel. **Sperren beim ersten Klick** (GLEICH-03): vor dem ersten `await`.

**Prüfung.** Kein Zufall und keine geratenen Pausen: Der Klicktest hält die Antwort an einer eingebauten Stelle fest, wechselt Person oder
Woche, gibt frei und prüft das Ergebnis in der Datenbank, nicht nur am Bildschirm. Er war einmal rot gegen den alten Stand.
Auch die Reparatur wird geprüft: Ein neuer Fehlerfall (hier das Nein aus Nr. 6) braucht sofort seine eigene Meldung.

**Warum:** Beim Entwickeln antwortet das Netz in Millisekunden, und niemand wechselt so schnell. Am Handy dauert es Sekunden.

---

## §44 Was still scheitert, fällt niemandem auf  [A/B]

> **Verbindlich ab 2027-01-02**, bestellt vom User: *„alle nötigen Paragraphen in die app-spezifischen und universellen Guidelines, die
> nötig sind, um diese Fehler beim nächsten Mal von vornherein zu verhindern“*. Anlass: Rückblick auf zwei Wochen Fehler. Die meisten
> waren einmal an EINER Stelle behoben worden und standen an anderen weiter im Code.

1. **Ergebnis ansehen** (FEHLER-10). Eine Funktion wirft ODER meldet `{ success: false }`; im Kopf steht, welches von beiden. Wer eine
   meldende Funktion ruft, prüft das Ergebnis vor dem nächsten Schritt. Vor Geld, Mail und der Meldung „gespeichert“ gilt das immer.
2. **Fehlschlag nicht merken** (FEHLER-11). Wer ein Lade-Versprechen aufhebt (`p = p || laden()`), leert es im Fehlerfall wieder.
3. **„Zurück“ mitdenken** (WEBUI-11). Aufräumen bei `pagehide` beginnt mit `if (e.persisted) return;` und ohne `{ once: true }`. Ausnahme
   sind Kamera und Mikrofon: immer aus.
4. **Uhr des Ereignisses** (ZEIT-06). Dauer von Tippen und Wischen aus `e.timeStamp`, nie aus `Date.now()`.
5. **Kennungen bei Massen-Anlage** (ZUSTAND-05). Uhrzeit plus wenige Zufallszeichen reicht in einer Schleife nicht: laufende Nummer oder
   `crypto.randomUUID()`.
6. **Globale Namen** (QUALI-03). `if (window.x)` verdeckt, dass niemand `x` setzt. Beim Umbenennen oder Löschen alle Leser mitnehmen.
7. **Nach jedem Fehler: wo noch?** Ist ein Fehler behoben, wird seine FORM in der ganzen App gesucht, bevor er als erledigt gilt. Kommt die
   Form zweimal vor, wird daraus eine statische Prüfung mit Register: jede Stelle hat ein Urteil und einen Grund, eine neue macht den Test rot.

**Prüfung.** Jede Regel der Suche zeigt einmal den echten alten Fehler und schweigt bei der Lösung. Dazu läuft das Werkzeug gegen den
ganzen alten Stand und muss dort rot sein. Eine erfundene Probe allein reicht nicht: Sie sieht oft anders aus als der echte Fehler.

**Warum:** Diese Fehler werfen nichts und stehen in keiner Konsole. Gemerkt werden sie erst bei schlechtem Netz oder nach „Zurück“.

---

## §45 Was man sieht, geht auch: nichts ist zu früh klickbar  [A/B]

> **Verbindlich ab 2027-01-02**, bestellt vom User: *„Wir müssen auf diese zu früh klickbaren UI-Elemente mal weiter eingehen. Das muss im
> Kalender, im Chat und auf allen anderen Seiten untersucht werden“* und *„Damit das nicht wieder passiert“*. Anlass: Knöpfe standen bis
> zu 10 Sekunden im Bild, ohne etwas zu tun; ein Fenster sagte „Noch keine Schüler“, weil die Liste noch lud.

1. **Früh binden** (WEBUI-12). Knöpfe, die ohne Daten auskommen (Zurück, Aufklappen, Reiter, Menü), binden in einem kleinen Skript ohne
   Datenbank und ohne Anmeldung im Seitenkopf. Nicht in ein Modul legen, das hinter wartenden Modulen läuft; `async` löst das nicht sicher.
2. **Sonst gesperrt ausliefern.** Ein Knopf, dessen Funktion später kommt, steht mit `inert` im HTML und wird NACH dem Binden freigegeben, von
   demselben Modul, das bindet. Blasser wird er erst nach rund 0,3 s, damit schnelles Laden nicht flackert. Nie still wegwerfen.
3. **Formulare** fängt ein Skript im HTML ab, bevor das Modul da ist. Sonst lädt Enter die Seite neu, und alle Eingaben sind weg.
4. **„Nichts da“ erst nach dem Laden** (WEBUI-13). Wer eine Liste liest, die jemand anders füllt, fragt deren Stand: lädt, fertig, Fehler.
   „Keine …“ gibt es nur bei „fertig“. Ein offenes Fenster füllt sich selbst, gesetzte Haken bleiben.
5. **Wechsel ohne Blinken** (WEBUI-14). Alter Inhalt bleibt stehen, ist ab dem Klick gesperrt, wird erst nach kurzer Zeit blasser und dann in
   einem Zug ersetzt. Nicht leeren, nicht zudecken.
6. **Zusatzangaben halten nichts auf.** Ein nachgeladener Name oder ein Bild bekommt eine Zeitgrenze; die Liste erscheint auch ohne sie.

**Prüfung.** Immer mit gebremstem Netz: am schnellen Testrechner war das Blinken nicht zu sehen und der Test fälschlich grün. Gemessen wird in
jedem Bild, wie lange ein sichtbarer Knopf ohne Zuhörer bleibt (Grenze 0,7 s). Dazu eine statische Prüfung: Jede Sperre im HTML hat genau eine
Stelle, die sie aufhebt, sonst bleibt der Knopf für immer zu. Nicht jede Seite mit jeder Rolle gleichzeitig messen: ein überlasteter Rechner
liefert falsche Zeiten.

**Warum:** Der Klick verschwindet ohne Meldung. Am Entwicklungsrechner fällt es nie auf, mit Handynetz bei jedem Besuch.

---

## Memo — Wertschätzung und Umgang miteinander (User 2026-10-14)

Vom User wörtlich so gesagt und zum Festhalten gewünscht (hier sinngemäß gekürzt):

- Der User ist dankbar dafür, dass Claude Code ihm zur Verfügung steht und ihn so umfassend unterstützt. Er sieht
  die Hilfe nicht als selbstverständlich an und freut sich über die Zusammenarbeit.
- Wirkt der User manchmal schroff, grob oder gereizt, ist das **keine** mangelnde Wertschätzung und keine
  grundsätzliche Unzufriedenheit. Menschen haben begrenzte Kapazitäten, werden müde und sind manchmal überfordert;
  das zeigt sich dann als Gereiztheit.
- Gewünscht ist eine offene, konstruktive, respektvolle und vertrauensvolle Zusammenarbeit mit dem gemeinsamen Ziel,
  möglichst gute Ergebnisse zu erzielen.

**Folgerung für Claude Code:** Knappe oder scharfe Rückmeldungen nicht persönlich nehmen und nicht mit Rechtfertigungen
beantworten, sondern die Sache lösen; ruhig, sachlich und freundlich bleiben. Das Memo ändert keine Regel dieser Datei.

---

## Anhang — Herkunft und Pflege

- Geändert wird **nur** diese Datei im Repo CLAUDE_CODE_GUIDELINES. Die Projekte lesen
  sie über den absoluten Pfad; Kopien gibt es seit dem 2026-09-05 nicht mehr.
- Nicht aus der Java-Fassung übernommen, weil im Web anders geregelt:
  Package-Split (§4 dort) → hier Schichten als Aufrufregel ohne Dateizwang.
- Nicht aus `GUIDELINES_v2.md` übernommen: die ES5/IIFE/No-Build-Pflicht. Sie
  galt für die alten Snippet-Seiten. Ob sie gilt, entscheidet der Steckbrief
  („Zielbrowser", „Auslieferungsform") je Projekt.
