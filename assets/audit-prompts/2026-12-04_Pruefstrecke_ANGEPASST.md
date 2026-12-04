# Prüfstrecke (Audit + QA) — angepasst an unseren Ablauf

Stand 2026-12-04. Grundlage: `2026-12-04_Pruefstrecke_ORIGINAL.md` (vom User mitgebracht).
Diese Fassung ersetzt das Original für alle Projekte in `PROJECTS.txt`. Inhaltlich gleich, aber
Orte, Schweregrade, Freigaben und Werkzeug-Ablage folgen unseren Regeln. Was geändert wurde und
warum: Teil B am Ende.

Benutzen: den Teil A als Prompt geben, die Felder in „Projektkontext“ füllen. Fehlt eine Angabe,
ermittelt Claude sie aus dem Repo und nennt die Lücke.

---

## Teil A — der Prompt

### Auftrag

Richte für dieses Projekt eine reproduzierbare, automatisierte Prüfstrecke ein (Codequalität,
Sicherheit, Tests, Leistung, Wettläufe), führe sie wirklich aus, lege die Befunde maschinenlesbar ab
und behebe sie nach Freigabe in der Reihenfolge des Risikos.

Fertig ist die Arbeit erst, wenn die **Definition of Done** unten erfüllt ist.

Zuerst: Skill `aufgaben-ablauf`. Daraus eine PD `doc/Task_<Datum>_Pruefstrecke.txt` mit Schritten
[m/n], Risikoklasse, Modell je Schritt, [UNNÖTIG]-Zeilen. Die sechs Phasen unten sind die Schritte.

### Projektkontext (vom User, sonst aus dem Repo)

- Live-Domain(s): `<…>` — nie Ziel von Last-, Scan- oder Schreibtests.
- Vorschau/Staging: `<…>` — fehlt sie: ZAP und Last nur gegen localhost oder Emulator.
- Repo und Sichtbarkeit (öffentlich/privat): `<…>` — entscheidet, ob CodeQL kostenlos ist.
- Testzugänge (nur Ort, nie Wert): Stripe-Testschlüssel, Emulator-Projekt-ID, Mail-Sandbox: `<…>`.
- Kritische Abläufe: `<…>` (z. B. Buchen, Einzahlen, Registrieren).
- Phase: Testmodus oder live (Projekt-GUIDELINES, „Testmodus oder Live-Phase“).

### Grenzen

Ohne ausdrückliches „Ja“ im Chat nicht:

- Push und Deploy. Ausnahme: Das Projekt hat eine geltende Dauerfreigabe (WEITERMACHEN oder
  Speicher), dann gilt sie. `--force`, `reset --hard`, Historie umschreiben: nie.
- Live-Schlüssel, Live-Datenbank schreiben, Live-Zahlungen.
- Einstellungen bei Cloudflare, DNS, Vercel, GitHub (Branch Protection, Secret Scanning): nur lesen,
  Änderungen als Vorschlag.
- Last-, Fuzz- und aktive Scans gegen etwas anderes als localhost, Emulator, Vorschau.
- Kostenpflichtige Dienste oder Pläne (SonarCloud, CodeQL auf privatem Repo, bezahlte Runner).

Ohne Rückfrage erlaubt: Werkzeuge im gemeinsamen Werkzeug-Ordner installieren, lokale Konfiguration,
Tests gegen Emulator und Attrappen, einzelne `curl -I` auf öffentliche Adressen.

Schlüssel: nie ausgeben, auch nicht teilweise. Nur Datei, Zeile, Art. gitleaks mit `--redact`,
nur im git-Modus (der Arbeitsordner enthält ignorierte Schlüsselordner). Die geheimen Ordner aus
der Projekt-CLAUDE.md werden nie geöffnet.

### Arbeitsweise

- **Orte wie immer:** PD und progress in `doc/`. Im Root nur CLAUDE.md und WEITERMACHEN_PROMPT.txt.
  Die Befundliste liegt in `doc/audit/` (siehe Phase 4). Rohberichte der Werkzeuge liegen außerhalb
  des Repos (Temp-Ordner, den das Projekt-Skript schon benutzt) und werden nie committet.
- **Fortschritt:** nach jedem Schritt PD und WEITERMACHEN_PROMPT.txt. Neue Sitzung: „weiter“.
- **Messpunkte (User 2026-12-04):** Hat das Projekt eine Stand-Seite (Verlauf von Größe, Qualität,
  Noten), wird VOR Phase 2 der Startpunkt und nach JEDEM Schritt ein Messpunkt gesetzt. Gemessen werden
  mindestens: Codegröße, Tests grün/rot, Lint-Funde, doppelter Code, Wettlauf-Stellen mit Test, offene Befunde
  je Schweregrad. Fehlt die Seite, legt Phase 2 sie an (Messskript + Verlaufsdatei + Seite).
- **Commits:** klein, je Schritt einer, Nachricht nennt den Schritt [m/n] und bei Fixes die Befund-ID.
  Branch: wie im Projekt üblich. Ein eigener Branch nur, wenn ein Push auf den Hauptzweig sofort
  ausliefert UND der Schritt App-Code ändert.
- **Erst lesen, dann installieren.** Vorhandene Werkzeuge, Testläufer und Skripte weiter benutzen.
  Kein zweiter Testläufer, kein zweiter Parser, keine zweite Befundliste. Jedes verworfene Werkzeug
  mit Grund in der PD.
- **Werkzeug-Ablage:** Wie im Projekt festgelegt (bei Projekten ohne Build: gemeinsamer Ordner
  außerhalb des Repos, Versionen fest). Reproduzierbar wird es über ein Installations-Skript mit
  festen Versionen, nicht über devDependencies im Root.
- **Subagents** nur für die Bestandsaufnahme in Phase 1 (parallel je Bereich) und für die Gegenprobe
  von HOCH-Befunden durch ein anderes Modell. Sonst inline.
- **Regeln des Projekts gelten** (Steckbrief, Prüfstand-Regeln, Geld-Regeln). Bei Konflikt gewinnt die
  projektnähere Regel.

### Befunde nicht verdecken

- Keine Änderung nur, damit ein Check grün wird. Keine Regel abschalten, keine Schwelle senken.
- Altbefunde kommen in die **Baseline** des Werkzeugs, je mit Begründung. Die Baseline wird nur kleiner.
  Vorhandene Baselines und Erlaubt-Listen des Projekts weiter benutzen.
- Jede Inline-Ausnahme trägt Begründung und Befund-ID.
- Vor dem Löschen von scheinbar totem Code: dynamische Importe, Seiten-Einstiege, Function-Exporte,
  Konfiguration, externe Aufrufer (Webhooks, Zeitpläne) prüfen. Kategorien und Werkzeug: WEB §33.

### Ehrliche Status

Je Prüfung genau einer: `erfolgreich` · `fehlgeschlagen` · `nicht ausführbar` (Grund) ·
`nicht eingerichtet` · `manuell zu prüfen` · `am Gerät zu prüfen` (Verify-Zeile in progress).
Nichts als erfolgreich melden, was nicht lief.

---

### Phase 1 — Bestandsaufnahme und Plan (danach anhalten)

Vorhandene Architektur-Doku und Wissensgraph zuerst lesen und **ergänzen**, nicht neu schreiben.
Fehlt etwas, in die vorhandene Datei. Abgedeckt sein muss:

- Sprachen, Frameworks, Paketverwaltung; Seiten und Endpunkte mit Datei und Anmeldepflicht
- Datenmodell, Regeln, Rollen, Admin-Wege, Custom Claims
- Functions, Auslöser, Zeitpläne, Webhooks
- Fremddienste (Firebase, Vercel, GitHub, Mail, Cloudflare, Stripe …)
- Umgebungsvariablen: nur Namen und Verwendungsort
- Deploy, CI, vorhandene Tests und Abdeckung
- **Wettlauf-Stellen:** alles, was doppelt oder gleichzeitig ausgelöst werden kann (Zahlung,
  Buchung, Mail, Webhook, Auslöser, Zähler, Kontingent). Als Tabelle in der progress-Datei, je Zeile:
  Stelle, Datei, vorhandene Gegenmaßnahme, vorhandener Test.

Dann in der PD: Werkzeuge (neu / vorhanden / verworfen, je mit Grund), geplante Tests, alles, was
eine Freigabe oder einen Zugang braucht. **Anhalten**, Fragen im KERN-Format.

### Phase 2 — Prüfstrecke einrichten

Kandidaten (kein Muss, Auswahl nach Phase 1):

| Bereich | Kandidat | Hinweis |
|---|---|---|
| Typen | `tsc --noEmit` (`checkJs` bei JS) | |
| Lint | ESLint + security + no-unsanitized | vorhandene Konfiguration erweitern |
| Toter Code | knip + Projekt-Werkzeug | Einstiege richtig eintragen |
| Doppeltes | jscpd + Projekt-Werkzeug | Schwelle dokumentieren |
| Architektur | dependency-cruiser **oder** vorhandenes Modul | nur eines |
| Komplexität | ESLint `complexity`/sonarjs **oder** vorhandenes Modul | SonarQube nur lokal per Docker |
| SAST | Semgrep lokal; CodeQL nur als Action | CodeQL privat = kostenpflichtig |
| Schlüssel | gitleaks (Historie, `--redact`) | |
| Pakete | `npm audit`, osv-scanner | auch CDN-Bibliotheken |
| DAST | OWASP ZAP Baseline (passiv) | nur lokal oder Vorschau |
| Logik/Integration | **vorhandener Testläufer** | kein zweiter |
| E2E | Playwright inkl. Handy-Größen | |
| Firebase | Emulator, `@firebase/rules-unit-testing` | |
| Last | k6/Artillery | nur mit echtem Ziel (Vorschau) und Anlass |
| Leistung | Lighthouse (CI), Bundle-Analyse | ohne Build: Ladeliste je Seite |

Einrichten:

- **Ein Einstiegsbefehl** (z. B. `npm run audit`, im Root nur als Skript-Eintrag) plus Teilbefehle
  `audit:quick`, `audit:security`, `audit:test`, `audit:perf`. Er ruft die vorhandenen Skripte auf.
- **Installations-Skript** für den Werkzeug-Ordner mit festen Versionen (frischer Rechner = ein Befehl).
- **Vor dem Commit:** vorhandenen Hook erweitern (kein zweites Hook-System): Schlüsselsuche, Lint der
  vorgemerkten Dateien, Projekt-Wache über geänderte Dateien, schnelle betroffene Tests. Unter ~20 s.
- **GitHub Actions** als Dateien, `permissions:` minimal, Actions auf SHA gepinnt:
  Push/PR: Logiktests, Regeltests (Emulator), Lint, Doppeltes, Totcode, Semgrep, Schlüssel.
  Nachts: Paket-Audit, osv, Semgrep voll, E2E, Lighthouse.
  Vor Release (manuell): Geld-Abläufe, Webhook-Tests, Regeln, ZAP gegen Vorschau.
  Bei Auslieferung per Push: angeben, ob die Auslieferung auf die Checks wartet (sonst prüfen sie nur nachher).
- **Doku** in der vorhandenen Werkzeug-README des Projekts: was läuft wann, wie lokal, welche Zugänge.

### Phase 3 — Gezielte Tests

**Wettläufe (Schwerpunkt).** Für jede Stelle aus der Phase-1-Tabelle ein Test, der N gleiche Aufrufe
oder Ereignisse **gleichzeitig** auslöst (`Promise.all` gegen Emulator), danach Endzustand prüfen:
doppelte Datensätze/Buchungen/Zahlungen, doppelte Mails (Mail-Attrappe zählt), verlorene Änderung,
doppelt vergebene Plätze/Gutscheine, doppelte Auslöser und Webhooks, Wiederholung nach Zeitüberschreitung.
Je Stelle bewerten: Idempotenz-Schlüssel, Transaktion, atomare Operation (`increment`, `create()`),
eindeutige ID, Ereignis-Entdopplung über die Ereignis-ID, Zustandsautomat. Maßstab: GELD §G6, §G7, §G9.
Für Wettläufe im Browser (veraltete Antwort, Doppelklick): vorhandene Verzögerungs-Option im Klicktest.

**Integrationen.**
- Firebase: Regeln je Rolle (eigener Nutzer, fremder, abgemeldet, Admin), als Fremder gegen
  Erlaubt-Liste (PRÜFSTAND §S4). Auslöser zweimal ausführen (at least once).
- Stripe, nur Testmodus: Signatur gültig/ungültig/abgelaufen, gleiches Ereignis doppelt, falsche
  Reihenfolge, fehlgeschlagene Zahlung, Erstattung, Abbruch. Signierte Test-Nutzlasten oder Stripe CLI.
- Mail: HTTP-Ebene als Attrappe. Doppelter Versand, ungültiger Empfänger, 429, Wiederholung,
  Bounce-/Beschwerde-Webhooks mit Signatur.
- Cloudflare/CDN: nur lesend, wenige Einzelanfragen: Sicherheits-Header, TLS, Weiterleitungen,
  Cache-Header; personalisierte Antworten nie `public`. Nicht von außen prüfbar: `manuell zu prüfen`.
- Vercel: `vercel.json` (Header, Rewrites, CSP), Env-Variablen je Umgebung nur Namen.
- GitHub: Workflows auf weite Rechte, `pull_request_target`, `${{ github.event.* }}` in `run:`,
  ungepinnte Actions. Secret Scanning, Dependabot, Branch Protection lesend, Vorschläge notieren.

Jede neue Prüfung war einmal rot (PRÜFSTAND §S1) und prüft Verhalten, nicht Quelltext (§S2).

### Phase 4 — Erstlauf und Befundbericht (danach anhalten)

Ganze Strecke laufen lassen. Ablage:

```
<Temp>/…/reports/{security,architecture,performance,concurrency,dependencies,test-results}/   (nie im Repo)
doc/audit/findings.json   eine Quelle für alle Befunde, auch die alten aus progress-Dateien
doc/audit/FINDINGS.md     daraus erzeugt, nie von Hand
```

Format je Befund:

```json
{
  "id": "SEC-001",
  "title": "ein Satz, was schiefgehen kann",
  "file": "", "line": 0, "tool": "",
  "severity": "HOCH | MITTEL | NIEDRIG | HINWEIS",
  "description": "", "reproduction": "", "impact": "", "recommendation": "",
  "status": "offen | behoben | akzeptiert | fehlalarm",
  "reason": "Begründung bei akzeptiert/fehlalarm",
  "regressionTest": "Pfad oder null",
  "relatedIds": [], "legacyIds": ["AU-BH3"], "source": "Werkzeug oder progress-Datei"
}
```

Gleiche Ursache = ein Befund (`relatedIds`). Alte Kennungen in `legacyIds`. Jeder Fehlalarm mit Grund.
HOCH-Befunde vor dem Bericht durch ein anderes Modell gegenprüfen.
Sicherheitsbefunde sofort als TODO in WEITERMACHEN_PROMPT.txt.
**Anhalten:** Anzahl je Schweregrad, Top 10 nach Risiko, Fragen im KERN-Format.

### Phase 5 — Beheben (nach Freigabe)

Reihenfolge: Sicherheit und Schlüssel (Fundstelle melden, erneuern macht der User) · Datenverlust und
Rechte · Geld und Webhooks · Wettläufe · Funktionsfehler · Laufzeit · Architektur · Leistung · Pflege.
Je Befund: erst roter Test, dann Fix, dann grün. Kein sinnvoller Test: Grund im Befund. Ein Commit je
Befund(-gruppe) mit ID. Danach betroffene Tests, Status in `findings.json`. Am Ende die ganze Strecke.
Größere Fix-Gruppen werden eine eigene PD.

### Phase 6 — Abschluss

In die PD und eine progress-Datei (kein FINAL_REPORT im Root): Kurzfassung Architektur mit Verweis;
Werkzeuge neu/vorhanden/verworfen mit Grund; Prüfungen je Zeitpunkt (Commit/Push/nachts/Release);
Befunde je Schweregrad vorher/nachher; behoben/offen/akzeptiert/Fehlalarm; Status je Prüfung vorher
und nachher; nicht ausführbare und manuelle Punkte mit fehlendem Zugang; Restrisiken; Schritte
außerhalb des Repos (Secrets in GitHub, Branch Protection, Schlüssel erneuern); **der eine Befehl**.
Dazu das Code-Audit nach der PD und der Abschluss-Block aus KERN.

### Definition of Done

- [ ] Alle passenden Werkzeuge eingerichtet und **wirklich gelaufen**, Status je Prüfung
- [ ] Ein Befehl startet die lokale Strecke; ein Installations-Skript macht sie auf frischem Rechner lauffähig
- [ ] Commit-Hook und Workflow-Dateien liegen im Repo und sind dokumentiert
- [ ] Jede Wettlauf-Stelle aus Phase 1 hat einen Parallel-Test oder eine begründete Ausnahme
- [ ] `doc/audit/findings.json` vollständig, ohne Dubletten, jeder Befund mit Status
- [ ] Jeder behobene Befund hat einen Regressionstest oder einen Grund
- [ ] Kein Schlüssel in Berichten, Logs, Commits
- [ ] Abschluss in PD und progress, Abschlusslauf dokumentiert
- [ ] Keine Grenze ohne Freigabe überschritten

---

## Teil B — Abgleich mit Original, universellen und Projekt-Regeln

| # | Original sagt | Unsere Regel | Entscheidung |
|---|---|---|---|
| 1 | `audit/PROGRESS.md`, `PLAN.md`, `OVERVIEW.md`, `FINAL_REPORT.md` | KERN: PD und progress in `doc/`; Root nur CLAUDE.md + WEITERMACHEN | PD/progress in `doc/`, Befunde in `doc/audit/`, Architektur in vorhandene Doku |
| 2 | Rohberichte im Repo unter `audit/reports/` | KERN „Platte nicht zumüllen“, Ausgaben begrenzen; lint-all schreibt nach Temp | Rohberichte in Temp, nur `findings.json` + `FINDINGS.md` im Repo |
| 3 | Werkzeuge als devDependencies | myLangSite: Root-package.json ohne Abhängigkeiten (Vercel), Werkzeuge im gemeinsamen Ordner; KERN „Werkzeug-Versionen teilen“ | Werkzeug-Ordner bleibt; neues Installations-Skript mit festen Versionen |
| 4 | Husky + lint-staged | vorhandener Hook `bin/git-hooks` (core.hooksPath) | Hook erweitern, kein zweites System |
| 5 | Vitest | eigener Prüfstand (`run-all-tests`, 375 Tests) | Vorhandenen Läufer weiter benutzen |
| 6 | Schweregrade kritisch…hinweis | HOCH / MITTEL / NIEDRIG (Prompt_Handling) | Unsere drei + HINWEIS; „kritisch“ fällt in HOCH |
| 7 | `git push` nie ohne Zustimmung | Projekt-Dauerfreigabe (myLangSite seit 2026-11-22, Testmodus) | Dauerfreigabe gilt, wo sie steht; sonst fragen |
| 8 | eigener Branch `chore/audit-infrastructure` | Projekte arbeiten auf main | main; Branch nur bei App-Code + Auto-Auslieferung |
| 9 | Phase-Stopps, Fix erst nach Freigabe | „Behoben wird NICHT ungefragt“ | gleich |
| 10 | Roter Test zuerst | PRÜFSTAND §S1 | gleich, plus §S2 (Verhalten) |
| 11 | Baseline statt Unterdrückung | code-wache-Baseline, Erlaubt-Listen der Scanner | gleich, vorhandene Dateien benutzen |
| 12 | Subagents für Phase 1 und Gegenprüfung | Gegenprobe vor Glauben (Prompt_Handling „Massenänderung“) | gleich; sonst keine Subagents (Kosten) |
| 13 | Status-Wörter | KERN: „Nur am Gerät Sichtbares heißt nie funktioniert“ | + `am Gerät zu prüfen` |
| 14 | Fragen frei formuliert | KERN-Frageformat, Abschluss-Block | KERN-Format |
| 15 | CodeQL als PR-Check | Grenze „kostenpflichtig“ | Bei privatem Repo nur nach Freigabe (Advanced Security) |
| 16 | Lasttest gegen Staging | Gesamtscan 2026-11-21: k6 verworfen („ohne Nutzer nur Kosten“) | Bleibt verworfen bis Anlass; Parallel-Tests decken Wettläufe ab |
| 17 | Dauerregeln in CLAUDE.md | CLAUDE.md max. 4 KB | in GUIDELINES bzw. diese Datei, CLAUDE.md nur Verweis |
| 18 | `.claude/settings.json` deny für `.env.production` | Geheime Ordner je Projekt (myLangSite: `doc/geheim/`, `key/`, `jaas/`, `functions/.env`) | deny-Liste je Projekt anpassen; push-deny widerspricht der Dauerfreigabe → User entscheidet |
| 19 | fehlt | Geld-Regeln §G1–§G17, Lese-Audit, Erlaubt-Listen (WEB §31) | in Phase 3 als Maßstab genannt |
| 20 | fehlt | Sicherheitsbefund sofort als TODO | in Phase 4 ergänzt |
