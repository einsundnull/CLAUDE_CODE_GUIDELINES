# Bisherige Audit-Prompts (Stand 2026-12-04)

Gesammelt aus den Projekten in `PROJECTS.txt`. Wortlaut so, wie er in der PD oder progress-Datei
steht (dort teils schon „gekürzt“ oder „sinngemäß“ vermerkt). Die Quelle steht je Eintrag; die
Ergebnisse stehen dort, nicht hier.

Wozu: Wer ein neues Audit plant, sieht hier, was schon gefragt wurde, mit welchem Umfang und
welcher Regel. So wird nichts doppelt geprüft und keine Prüfart vergessen.

Arten: **G** Gesamt-Audit · **P** Audit nach einer PD · **S** Sicherheit/Geld · **W** Werkzeuge ·
**R** Redundanz/Verkleinern · **N** Nachprüfung · **T** Thema (ein Bereich)

---

## 1. myLangSite

### 1.1 2026-05-14 · G · Erstes Code-Audit
Quelle: `myLangSite/doc/AUDIT_2026-05-14.md`, Ergebnisliste `doc/Code Audit.txt`.
Prompt nicht im Wortlaut gespeichert. Methode laut Datei: „5 parallele Explore-Agents (Dead-Code,
Redundanz, Bugs/Races, Auth-State, Outdated)“. Ziel: „Bugs fixen + Codebase reduzieren ohne
Feature-Branches zu blockieren“. Ausgabe: Backlog mit Datei:Zeile, Modell, Aufwand, Risiko [A]/[B]/[C].

### 1.2 2026-05-17 · T · Firebase-Code-Audit
Quelle: `myLangSite/doc/FIREBASE_CODE_AUDIT.md`. Prompt nicht im Wortlaut gespeichert.
Umfang: alle JS-Dateien mit direktem Firebase-Zugriff. Kategorien: Race-Conditions, Security,
Memory-Leaks, Bugs, Inkonsistenzen, Redundanz. Schweregrade KRITISCH / HOCH / MITTEL / NIEDRIG.

### 1.3 2026-06-01 · G · Audit-Prompt, Ursprung der festen Regel
Quelle laut `universal/Prompt_Handling.txt` („CODE-AUDIT NACH JEDER PD“):
`myLangSite/Task_2026-06-01_Code-Audit-Findings.txt`. **Die Datei ist nicht mehr auffindbar**
(weder `doc/` noch `doc/archiv/`). Ihr Inhalt lebt als Prüfliste in Prompt_Handling.txt weiter.

### 1.4 2026-06-11 · G+R · Codebase-Audit und Verkleinern
Quelle: `myLangSite/doc/Task_2026-06-11_Codebase-Audit-Reduction.txt`, Ergebnis `doc/AUDIT_2026-06-11.md`.
> Lies Prompt_Handling.txt + UNIVERSAL_GUIDELINES.md + WEITERMACHEN_PROMPT.txt.
> Achte streng auf Styling-Guidelines.
> Untersuche Code auf: Redundanz, Bugs, Inkonsistenz, Race Conditions, Veraltete Implementierungen,
> Auth-State-Probleme, Fehlende Safety-Checks, Infinite Loops.
> Code-Reduktions-Möglichkeiten (.js + .html), ohne Code zu brechen, ohne Möglichkeit für zukünftige
> Feature-Branches zu verlieren. Einteilung: [A] 100% sicher / [B] geringes Risiko / [C] hohes Risiko.

Hinweis: Die Risiko-Skala hier weicht von Prompt_Handling ab ([A] = größtes ROI). Die PD folgte dem User.

### 1.5 2026-06-11 · T · Service-Layer-Audit
Quelle: `myLangSite/doc/Task_2026-06-11_Service-Layer-Audit.txt`.
> Die Client Layer soll die DB niemals direkt berühren. Es soll alles durch eine Service-Layer gehen.
> Untersuche, wie weit dies bereits realisiert ist.

### 1.6 2026-11-12 · T+S · Videochat-Audit
Quelle: `myLangSite/doc/Task_2026-11-12_Videochat-Audit-Ablauf.txt`.
> Wir lassen jetzt erstmal alle Tasks ruhen und benutzen diese Fable-Session, um den Videochat auf
> Bugs, Schwachstellen, Sicherheitslücken zu prüfen und gleichzeitig noch Best-Practice-Vorschläge
> zu bekommen. […] Bitte alle Befunde als Tabellenform ausgeben und pd.txt anlegen. Die Nachprüfung
> durch Fable [soll] durch ein anderes Modell tokensparender erledigt werden [können].

Besonderheit: Schritt [1/9] = Gegenprobe jedes Befunds durch ein anderes Modell (bestätigt / widerlegt / unklar).

### 1.7 2026-11-17 · G · Bug-Audit 1 (Kennungen AU-BG)
Quelle: `myLangSite/doc/Task_2026-11-17_Bug-Audit-Gesamt.txt`.
> Bitte in den Guidelines die Bug Audit Guidelines suchen und Bug Audit durchführen. Wir reden dabei
> hauptsächlich über Codebugs. Alle anderen Unstimmigkeiten, die entdeckt werden, bitte auch
> auflisten, Liste erstellen.

Vorgehen: Geld- und Rechte-Code Zeile für Zeile, Rest per Muster-Suche mit Gegenprobe.

### 1.8 2026-11-18 · G · Bug-Audit 2, 3, 4 (AU-BH, AU-BI, AU-BJ)
Quellen: `myLangSite/doc/Task_2026-11-18_Bug-Audit-2.txt`, `-3.txt`, `-4.txt`.
> „Weiter, bugaudit“ · „weiter“ · „weiter … mt, deploy und push, code audit wiederholen“

Umfang je Runde: was die Vorrunde NICHT Zeile für Zeile las, plus die Fixes der Vorrunde.
Bug-Audit 4: nur der Fix-Commit Zeile für Zeile („neuer Code = wahrscheinlichste Fehlerquelle“).

### 1.9 2026-11-18 · S · OWASP- und Saga-Gesamtprüfung
Quelle: `myLangSite/doc/Task_2026-11-18_OWASP-Saga-Gesamtpruefung.txt`.
> Wir überprüfen noch einmal, ob jetzt alle Funktionen dem OWASP und Saga entsprechen. Du gibst mir
> eine Liste, dann wirst du alle Fehler abarbeiten und pushen und deployen. Wenn das zu Ende ist,
> schauen wir uns noch einmal den Chat an, ob der OWASP und Saga entspricht. Sag mir auch, ob OWASP
> und Saga auch auf die Chat-Funktion anzuwenden gehen.

Maßstab: `GELD_RECHTE_UNIVERSAL.md` §G1–§G15 (OWASP API Top 10 2023, ASVS, Saga).

### 1.10 2026-11-18 · N+S · OWASP- und Saga-Nachprüfung
Quelle: `myLangSite/doc/Task_2026-11-18_OWASP-Saga-Nachpruefung.txt`.
> weiter … Noch einmal gegen OWASP und Saga testen.

Besonderheit: Gegenprobe jedes Fixes („gibt es einen zweiten Weg drumherum?“) plus neue Eingänge.

### 1.11 2026-11-20 · S+W · Golive in 2 Wochen
Quelle: `myLangSite/doc/Task_2026-11-20_Golive-2-Wochen.txt`.
> Welche nächsten Schritte empfiehlst du, wenn wir die App innerhalb der nächsten 2 Wochen
> produktionsreif bekommen wollen? Was würdest du überprüfen? Welche OWASP, welche Saga, welche Lint?
> Außerdem kannst du Playwright installieren?

Ergebnis: ESLint+Security, Semgrep, gitleaks, Saga-Geldkette, Lese-Audit aller Regeln, Playwright-E2E,
OWASP ZAP passiv gegen Vercel-Vorschau, ASVS 5.0 Stufe 2.

### 1.12 2026-11-20 · T · Regelwerke für Lesen und Schreiben (Daten-Audit)
Quelle: `myLangSite/doc/Task_2026-11-20_Regelwerke-Daten-Audit.txt` (dort „gekürzt, sinngemäß“).
> Wie es für Geld das Saga-Prinzip und für Sicherheit OWASP gibt, gibt es sicher Regelwerke für das
> Lesen (Kalender, Listen) und Schreiben in eine Datenbank. 1) Wie heißen sie? 2) […] welche
> Regelwerke gibt es, welche haben wir angewendet, welche nicht? 3) Welche Stellen der Plattform
> werden auf Einhaltung geprüft […] 4) Reicht Opus für die Tiefenprüfung, oder Fable?

### 1.13 2026-11-21 · W+R · Gesamtscan mit Werkzeugen
Quelle: `myLangSite/doc/Task_2026-11-21_Gesamtscan-Fable.txt`.
> Du darfst alles pushen, deployen oder Tools herunterladen, die nötig sind, um dieses Projekt so gut
> es geht auf Bugs oder Verbesserungsmöglichkeiten zu scannen. Was müsstest du tun und welche Tools
> bräuchtest du, um dieses Projekt mit Fable einmal komplett nach den neuesten Standards und Best
> Practice, die auf meinem Laptop und unter den gegebenen Umständen möglich sind, zu scannen, so dass
> wir die Codebase, wenn es geht, sauber und gefahrenfrei weiter reduzieren können. Gib mir außerdem
> eine Einschätzung 1–10 … Sicherheit im Produktionsmodus, Qualität, Codebase-Größe …

Ergebnis: `bin/lint-all.mjs` (eslint, jscpd, knip, tsc, stylelint, npm audit, semgrep, gitleaks, osv).
Bewusst verworfen: SonarQube-Server, k6-Lasttest, Gerätefarm.

### 1.14 2026-12-02 · N+W · Nachprüfung mit den neuen Werkzeugen
Quelle: `myLangSite/doc/Task_2026-12-02_Nachpruefung-mit-Werkzeugen.txt`.
> Alle Punkte, die wir in den letzten Tagen überprüft haben, noch einmal mit den neuen Tools, die wir
> zum Testen entwickelt haben überprüfen. Liste mir in einer Tabelle auf, welche Fehlerquellen du
> untersucht, was du findest und wieviel Zeilen Code wir sparen.

### 1.15 2026-12-03 · W · Code-Slop-Auditor (eigenes Werkzeug)
Quelle: `myLangSite/doc/Task_2026-12-03_Code-Slop-Auditor.txt` (dort gekürzt).
> Implementierung eines AI Code Slop Auditors — eigenständiges, modulares, rein mechanisches
> Analysewerkzeug. Module A Duplikate, B toter Code, C Komplexität, D Architektur, E KI-Muster (nur
> Verdacht), F Zuverlässigkeit, G Abhängigkeiten. Keine KI-Bewertung, keine Refaktorierung, keine
> Code-Änderung. CLI „npm run code-audit“, JSON-Export (deterministisch), Tests je Modul.

### 1.16 2026-12-03 · T · Wettlauf-Suche (Race Conditions)
Quelle: `myLangSite/doc/Task_2026-12-03_Wettlauf-Suche.txt`.
> Und kannst du vorher sagen, ob es möglich ist, diese Art von Race Conditions, die wir gerade beim
> Kalender verschmelzen entdeckt haben, also Buchungspanel und Vorschlagspanel, auf irgendeine Art
> und Weise auch an anderen Stellen zu entdecken, effizient zu entdecken und aufzudecken und dafür
> eine pd.txt anzulegen.

Arten W1–W5 (veraltete Antwort, veralteter Zwischenspeicher, Doppelklick, Wechsel beim Laden,
doppelter Listener). Werkzeug: `E2E_LANGSAM=zufall`.

### Weitere Themen-Audits in myLangSite (nur genannt)
CSS-Color-Audit 2026-05-22, CSS-Vollaudit 2026-05-23, Sprache-Audit-Reste 2026-10-23,
Trainer-/Verifizierungs-/Google-Login-Audits 2026-11-15/16/17, Vorschlag-Raster-Audit 2026-11-23,
Zeitzonen-Prüfung 2026-11-30, Firefox-Prüfung 2026-12-03 — je `doc/Task_*` mit dem Namen.

---

## 2. WingsOfFury

### 2.1 2026-11-02 · G · Guideline-Verstöße, dann Bug-Audit
Quelle: `WingsOfFury/doc/Task_2026-11-02_0800_Audit-Guidelines-Bugs.txt`.
> Untersuche das Projekt auf Verstöße der Guidelines und der Universal-Guidelines. Wenn dieses
> abgeschlossen ist, dann untersuche es auf Bugs, also das Bug-Audit aus den Guidelines ausführen.

### 2.2 2026-11-04 · G · Audit seit dem letzten Gesamt-Audit
Quelle: `WingsOfFury/doc/progress_2026-11-04_1200_Audit-seit-0211.txt`.
> finde Redundanzen und Bugs, Race Conditions, Sicherheitslücken und so weiter. Bevor du sie löst,
> liste sie mir auf.

Umfang: alle Commits seit dem letzten Gesamt-Audit, plus der einzige Teil mit Netz (Server) ganz.

---

## 3. nback

### 3.1 2026-10-22 · P · Code-Audit nach PD
Quelle: `nback/doc/progress_2026-10-22_Nacht-Code-Audit.txt`. Prompt: „weiter“ (Schritt [7/7] der PD).
Muster für das Audit nach einer PD: Umfang = nur berührte Dateien; „Geprüft ohne Befund“ wird genannt.

---

## 4. GameLoop2 und SpriteRigEditorClaude (Java)

### 4.1 2026-02 bis 2026-09 · R · Redundanz-Audits
Quellen: `GameLoop2/src/main/doc/Audit Redundanz *.txt` (9 Dateien, u. a. Dialog-Overlay, CopyDialog,
DeleteDialog, Ausweichen), `Audit Doppelklick-Konvention 2026-08-27.txt`;
`SpriteRigEditorClaude/doc/Audit Redundanz *.txt` (3 Dateien, 2026-09-18).
Prompts nicht im Wortlaut gespeichert; die Dateien sind Ergebnis-Tabellen (Variable, Datei, Zeile,
Zweck, Status, Vorschlag).

---

## Was sich daraus als Muster ergibt

1. Befunde nach HOCH / MITTEL / NIEDRIG, je Datei:Zeile und ein Satz. Behoben wird erst nach Freigabe.
2. Jede Runde nennt ihren Umfang und was sie NICHT gelesen hat („TEILWEISE“).
3. Folgerunden lesen das, was die Vorrunde ausließ, und die Fixes der Vorrunde.
4. Werkzeugbefunde gelten erst nach Gegenprobe; Gegenprobe gern durch ein anderes Modell.
5. Geld und Rechte werden Zeile für Zeile gelesen, der Rest per Muster-Suche.
6. Kennungen je Runde mit eigenem Kürzel (AU-BG, AU-BH …), immer mit einem Satz Bedeutung.
7. Lücke über alle Runden: Befunde liegen verstreut in rund 30 progress-Dateien. Es gibt keine
   gemeinsame, maschinenlesbare Befundliste und keine Prüfung auf Dubletten über Runden hinweg.
