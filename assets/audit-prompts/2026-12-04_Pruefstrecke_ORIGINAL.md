# Auftrag: Automatisierte Audit- und QA-Prüfstrecke für dieses Repository

## Ziel

Richte in diesem Repository eine reproduzierbare, automatisierte Prüfstrecke ein (Codequalität, Security, Tests, Performance, Race Conditions), führe sie tatsächlich aus, dokumentiere die Ergebnisse maschinenlesbar und behebe danach die Befunde nach Priorität.

Die Arbeit ist erst abgeschlossen, wenn alle Punkte der **Definition of Done** (unten) erfüllt sind. Nur Werkzeuge zu installieren reicht nicht.

## Projektkontext (von mir vor dem Start auszufüllen)

- Produktions-Domain(s): `<...>`: niemals Ziel von Last-, Scan- oder Schreibtests
- Staging-URL: `<...>`: falls leer, Last- und ZAP-Tests nur gegen lokale Builds/Emulatoren
- GitHub-Repository: `<owner/repo>`
- Vorhandene Testzugänge: Stripe-Testkeys (`sk_test_…`), Firebase-Projekt-ID für den Emulator, Mailgun-Sandbox-Domain: `<wo hinterlegt, z. B. .env.test>`
- Besondere Geschäftsprozesse, die mir wichtig sind: `<z. B. Checkout, Registrierung, Buchung>`

Fehlt eine Angabe, ermittle sie selbst aus dem Repository. Wenn das nicht geht, dokumentiere die Lücke und arbeite mit allem anderen weiter.

## Harte Grenzen

Diese Grenzen gelten während des gesamten Auftrags. Sie schützen Produktivsysteme, echte Kunden und Zahlungen, und ein Fehler hier lässt sich oft nicht rückgängig machen.

Ohne meine ausdrückliche Zustimmung im Chat **nicht** ausführen:

- Deployments jeglicher Art (`firebase deploy`, `vercel --prod`, `vercel deploy`, Push auf `main`/Release-Branches)
- `git push` überhaupt, sowie `git push --force`, `git reset --hard` und das Umschreiben der Historie
- Änderungen an Cloudflare, DNS, Vercel-Projekteinstellungen, GitHub-Repository-Einstellungen oder Branch Protection (lesen ist erlaubt)
- Alles, was Live-Schlüssel benutzt (`sk_live_…`, Produktions-Firebase, Mailgun-Produktionsdomain)
- Schreibende oder löschende Operationen auf nicht-lokalen Datenbanken
- Last-, Fuzz- oder Aktiv-Scans (k6, Artillery, OWASP ZAP Active Scan) gegen andere Ziele als `localhost`, Emulatoren oder die oben genannte Staging-URL
- Kostenpflichtige Dienste oder Accounts anlegen (z. B. SonarCloud, kostenpflichtige Actions-Runner)

Erlaubt ohne Rückfrage: lokale Installationen als devDependencies, lokale Konfiguration, Tests gegen Emulatoren und Mocks, ungefährliche Lesezugriffe (z. B. einzelne `curl -I` auf öffentliche URLs zur Header-/TLS-Prüfung).

Secrets: Gib gefundene Zugangsdaten niemals aus, auch nicht teilweise, nicht in Reports, Logs oder Commits. Dokumentiere nur Datei, Zeile und Art des Fundes. Nutze bei Gitleaks `--redact`.

## Arbeitsweise

- **Branch:** Prüfe `git status`. Ist der Arbeitsbaum nicht sauber, halte an und frag mich. Sonst arbeite auf einem neuen Branch `chore/audit-infrastructure`.
- **Fortschritt persistent halten:** Führe `audit/PROGRESS.md` (erledigte Schritte, offene Schritte, Entscheidungen, Blocker). Lies diese Datei zuerst, wenn du in einer neuen Session oder nach einer Kontext-Komprimierung weitermachst.
- **Kleine Commits:** Committe nach jedem abgeschlossenen logischen Schritt (Conventional Commits, z. B. `chore(audit): add knip config`). So bleibt jede Änderung einzeln nachvollziehbar und rückgängig machbar.
- **Subagents nutzen:** Verteile die Bestandsaufnahme (Phase 1) auf parallele Subagents, z. B. Frontend, Backend/Functions, Integrationen, CI/Deployment. Lass kritische und hohe Befunde vor dem Bericht von einem separaten Subagent gegenprüfen, der die Befunde nicht selbst erzeugt hat (True Positive oder False Positive?).
- **Erst lesen, dann installieren:** Installiere ein Werkzeug nur, wenn es zur tatsächlichen Architektur passt. Prüfe vorher, ob es oder eine gleichwertige Alternative schon vorhanden ist. Nutze vorhandene Konfigurationen, Scripts und Testhelfer weiter, statt Parallelstrukturen anzulegen.
- **Konventionen respektieren:** Halte dich an bestehende Projektregeln (`CLAUDE.md`, Lint-Regeln, Ordnerstruktur, Code-Stil).

### Befunde nicht verdecken

Ziel ist ein ehrliches Bild des Codes, keine grüne Pipeline. Deshalb:

- Ändere keinen Code und keine Konfiguration nur, damit ein Check grün wird.
- Deaktiviere keine Regeln und senke keine Schwellen. Unterdrücke nichts global.
- Bestehende Befunde, die nicht sofort behoben werden, kommen in eine **Baseline-Datei** des jeweiligen Tools, jeweils mit Begründung. So schlagen neue Befunde trotzdem an.
- Jede Inline-Unterdrückung (`eslint-disable`, `nosemgrep`, `// @ts-expect-error`) braucht einen Kommentar mit Begründung und Befund-ID.
- Bevor du vermeintlich ungenutzten Code entfernst, prüfe dynamische Imports, Framework-Einstiegspunkte (z. B. Next.js-Routen, Firebase-Function-Exports, Vercel-API-Routen), Konfigurationsdateien und externe Aufrufer (Webhooks, Cron).

### Ehrliche Statusangaben

Verwende für jede Prüfung genau einen dieser Status. Erfinde keine Ergebnisse, und melde nichts als erfolgreich, was nicht tatsächlich ausgeführt wurde:

`erfolgreich` · `fehlgeschlagen` · `nicht ausführbar` (mit Grund) · `nicht eingerichtet` · `manuell zu prüfen`

---

## Phase 1: Bestandsaufnahme und Plan (danach anhalten)

Ermittle aus dem Repository und dokumentiere in `audit/architecture/OVERVIEW.md`:

- Sprachen, Frameworks, Package Manager, Monorepo-Struktur
- Frontend-/Backend-Architektur, API-Endpunkte (mit Datei und Auth-Anforderung)
- Datenmodell (Firestore-Collections bzw. DB-Schema) und Security Rules
- Authentifizierung und Berechtigungsmodell (Rollen, Admin-Pfade, Custom Claims)
- Serverless Functions, Trigger, Background Jobs, Cronjobs, Webhooks
- Externe Integrationen: Firebase, Vercel, GitHub, Mailgun, Cloudflare, Stripe und weitere
- Umgebungsvariablen: nur Namen und Verwendungsort, **keine Werte**
- Deployment- und CI-Konfiguration, vorhandene Tests und Testabdeckung
- Kritische Geschäftsprozesse und **Nebenläufigkeits-Hotspots**: Stellen, an denen derselbe Vorgang mehrfach oder gleichzeitig ausgelöst werden kann (Zahlungen, Bestellungen, E-Mail-Versand, Webhooks, Trigger, Zähler, Kontingente)

Lege danach `audit/PLAN.md` an mit:

1. den Werkzeugen, die du installieren willst, jeweils mit Begründung; für jedes verworfene Werkzeug den Grund
2. den Tests, die du schreiben willst (vor allem Race Conditions und Integrationen)
3. allen Schritten, die meine Zustimmung oder Zugänge brauchen

**Halte hier an** und warte auf meine Freigabe des Plans.

## Phase 2: Werkzeuge und Prüfstrecke einrichten

Wähle anhand der Bestandsaufnahme aus. Die folgende Liste ist ein Ausgangspunkt und keine Pflicht:

| Bereich | Kandidaten | Hinweis |
|---|---|---|
| Typen | `tsc --noEmit` mit `strict` | Nur bei TypeScript. Bei JS gegebenenfalls `checkJs` erwägen |
| Lint | ESLint (inkl. Security-Plugin) | Vorhandene Konfiguration erweitern, nicht ersetzen |
| Toter Code | Knip | Einstiegspunkte des Frameworks korrekt konfigurieren |
| Duplikate | jscpd | Schwellwert dokumentieren |
| Architektur | dependency-cruiser | Zirkuläre Imports, Schichtregeln |
| Komplexität | ESLint `complexity`/`sonarjs` | SonarQube nur, wenn lokal per Docker sinnvoll; SonarCloud ist kostenpflichtig und braucht Zustimmung |
| SAST | Semgrep (lokal), CodeQL (nur als GitHub Action) | |
| Secrets | Gitleaks (inkl. Git-Historie, `--redact`) | |
| Dependencies | `npm/pnpm/yarn audit`, OSV-Scanner | |
| DAST | OWASP ZAP Baseline (passiv) | Nur gegen lokal oder Staging |
| Unit/Integration | Vitest (oder vorhandenes Framework) | |
| E2E | Playwright inkl. Mobile-Viewports | |
| Firebase | Emulator Suite, `@firebase/rules-unit-testing` | |
| Last | k6 oder Artillery | Nur lokal oder Staging |
| Performance | Lighthouse CI, Bundle-Analyse | |

Richte ein:

- **Scripts** im tatsächlich verwendeten Package Manager, darunter ein einziger Einstiegsbefehl (z. B. `npm run audit`), der alle lokal ausführbaren Prüfungen startet und die Reports nach `audit/` schreibt. Zusätzlich Teil-Scripts wie `audit:quick`, `audit:security`, `audit:test`, `audit:perf`.
- **Pre-Commit** (z. B. Husky + lint-staged oder vorhandenes Tool): Typecheck, Lint, betroffene Unit-Tests, Gitleaks.
- **GitHub Actions** als Dateien im Branch (noch nicht pushen), mit `permissions:` auf das Minimum gesetzt und Actions auf feste Versionen/SHAs gepinnt:
  - *Pull Request:* Build, Unit + Integration, Knip, jscpd, dependency-cruiser, Semgrep, CodeQL, Firebase-Rules-Tests (Emulator), Playwright
  - *Nächtlich:* vollständiger Dependency-Audit, Security-Scans, erweiterte Integrationstests, Lighthouse, Lasttests gegen Staging (nur wenn Staging existiert)
  - *Vor Release (manuell oder per Tag):* kritische Geschäftsprozesse, Stripe-Webhook-Tests, Firebase-Berechtigungen, ZAP, E2E
- **Dokumentation** in `audit/README.md`: Was läuft wann, wie startet man es lokal, welche Zugänge sind nötig.

## Phase 3: Gezielte Tests schreiben

### Race Conditions (Schwerpunkt)

Statische Analyse findet diese Fehler kaum. Schreibe für jeden Nebenläufigkeits-Hotspot aus Phase 1 einen reproduzierbaren Test, der identische Requests oder Events **gleichzeitig** auslöst (z. B. `Promise.all` mit N parallelen Aufrufen gegen den Emulator oder den lokalen Server). Prüfe danach den Endzustand auf:

- doppelt gespeicherte Datensätze, Bestellungen oder Zahlungen
- mehrfach versendete E-Mails (Mailgun gemockt, Aufrufe zählen)
- überschriebene Daten (Lost Update) und inkonsistente Zustände
- mehrfach vergebene Ressourcen (Gutscheine, Plätze, Kontingente)
- doppelt ausgeführte Trigger und Webhooks, Retries nach Timeouts

Bewerte jeweils, ob eine geeignete Gegenmaßnahme existiert: Idempotency Keys, Transaktionen, atomare Operationen (`FieldValue.increment`, `create()` statt `set()`), eindeutige IDs/Constraints, Event-Deduplizierung über die Event-ID, Optimistic Locking, Zustandsmaschinen mit erlaubten Übergängen.

### Integrationen

- **Firebase:** Security Rules vollständig gegen den Emulator testen (eigener Nutzer, fremder Nutzer, nicht angemeldet, Admin). Trigger auf doppelte Ausführung testen (Functions sind "at least once").
- **Stripe:** nur Testmodus. Webhook-Signaturprüfung (gültig, ungültig, abgelaufen), doppelte Zustellung desselben Events, falsche Reihenfolge der Events, fehlgeschlagene Zahlung, Refund, Checkout-Abbruch. Dafür die Stripe CLI (`stripe trigger`, `stripe listen`) oder signierte Test-Payloads verwenden.
- **Mailgun:** HTTP-Ebene mocken, keine echten Sendungen. Doppelte Versandversuche, ungültige Empfänger, 429-Rate-Limits, Retry-Verhalten, Bounce-/Complaint-Webhooks inkl. Signaturprüfung.
- **Cloudflare:** nur lesend. Security Header, TLS, Redirects und Cache-Header der öffentlichen URLs mit wenigen Einzelrequests prüfen. Besonders prüfen, ob personalisierte Antworten als `public` cachebar markiert sind. Konfigurationen, die sich nicht von außen prüfen lassen, als `manuell zu prüfen` aufnehmen.
- **Vercel:** Produktions-Build lokal (`vercel build` oder Framework-Build), `vercel.json`/Rewrites/Header, Trennung der Env-Variablen nach Production/Preview/Development (nur Namen).
- **GitHub:** Workflows auf zu weite Berechtigungen, `pull_request_target`-Risiken, Script Injection über `${{ github.event.* }}` und ungepinnte Actions prüfen. Den Status von Secret Scanning, Dependabot und Branch Protection lesend erfassen und Änderungsvorschläge dokumentieren.

## Phase 4: Erstlauf und Befundbericht (danach anhalten)

Führe die gesamte Prüfstrecke aus. Speichere die Rohreports der Tools (JSON/SARIF/HTML) unter:

```
audit/
  reports/{security,architecture,performance,concurrency,dependencies,test-results}/
  findings.json      # konsolidiert, eine Quelle der Wahrheit
  FINDINGS.md        # menschenlesbar, aus findings.json erzeugt
```

Jeder Befund in `findings.json` hat dieses Format:

```json
{
  "id": "SEC-001",
  "title": "",
  "file": "",
  "line": 0,
  "tool": "",
  "severity": "kritisch | hoch | mittel | niedrig | hinweis | false-positive",
  "description": "",
  "reproduction": "",
  "impact": "",
  "recommendation": "",
  "status": "offen | behoben | akzeptiert | false-positive",
  "regressionTest": "Pfad zum Test oder null",
  "relatedIds": []
}
```

Fasse Meldungen mit derselben Ursache zu einem Befund zusammen (`relatedIds`). Begründe jeden False Positive.

**Halte hier an.** Zeig mir eine Übersicht mit der Anzahl der Befunde je Schweregrad und den Top-10 nach Risiko. Warte auf meine Freigabe für die Fehlerbehebung.

## Phase 5: Fehler beheben

Reihenfolge:

1. Sicherheitslücken und Secrets (offengelegte Secrets: Fundstelle melden; die Rotation erfolgt durch mich)
2. Datenverlust und Berechtigungsfehler
3. Zahlungs- und Webhook-Fehler
4. Race Conditions und doppelte Ausführungen
5. Kritische Funktionsfehler
6. Build- und Laufzeitprobleme
7. Architektur und Abhängigkeiten
8. Performance
9. Wartbarkeit und Codequalität

Für jeden Fix gilt:

- Schreibe zuerst den Regressionstest, der den Fehler zeigt und rot ist. Behebe dann den Fehler, bis der Test grün ist. Wenn ein Test technisch nicht sinnvoll ist, begründe das im Befund.
- Fasse zusammenhängende Fehler zusammen, halte die Änderung aber klein. Pro Befund oder Befundgruppe ein Commit mit der Befund-ID in der Commit-Nachricht.
- Führe danach die betroffenen Tests erneut aus und aktualisiere den Status in `findings.json`.

Lauf zum Schluss die gesamte Prüfstrecke erneut.

## Phase 6: Abschlussbericht

Lege `audit/FINAL_REPORT.md` an mit:

1. Architekturübersicht (Kurzfassung mit Verweis auf `OVERVIEW.md`)
2. Installierten Werkzeugen und verworfenen Werkzeugen, jeweils mit Grund
3. Eingerichteten Prüfungen je Zeitpunkt (Commit / PR / nächtlich / Release)
4. Befunden je Schweregrad, getrennt in vorher und nachher
5. Behobenen, offenen und akzeptierten Befunden sowie False Positives
6. Testergebnissen vor und nach den Änderungen, mit Status je Prüfung
7. Nicht ausführbaren und manuell zu prüfenden Punkten, jeweils mit fehlendem Zugang oder Grund
8. Verbleibenden Risiken
9. Den nötigen Schritten außerhalb des Repos (Push, Secrets in GitHub hinterlegen, Branch Protection, Secret Rotation)
10. **Einem einzigen Befehl**, der künftig alle lokalen Prüfungen startet

## Definition of Done

- [ ] Alle passenden Werkzeuge sind konfiguriert und **tatsächlich ausgeführt**
- [ ] Ein Befehl (z. B. `npm run audit`) startet die lokale Prüfstrecke reproduzierbar auf einem frischen Checkout
- [ ] Pre-Commit-Hooks und GitHub-Actions-Workflows liegen im Branch und sind dokumentiert
- [ ] Jeder Nebenläufigkeits-Hotspot hat einen Parallelitätstest
- [ ] `audit/findings.json` ist vollständig, ohne Duplikate, und jeder Befund hat einen Status
- [ ] Jeder behobene Befund hat einen Regressionstest oder eine Begründung, warum keiner sinnvoll ist
- [ ] Kein Secret erscheint in Reports, Logs oder Commits
- [ ] `audit/FINAL_REPORT.md` existiert, und der Abschlusslauf ist dokumentiert
- [ ] Keine der harten Grenzen wurde ohne Zustimmung überschritten

Beginne mit Phase 1.

---
---

## Anhang (nicht Teil des Prompts): Empfohlene Absicherung in Claude Code

Damit die harten Grenzen auch technisch durchgesetzt werden, lege vor dem Start `.claude/settings.json` im Repository an (oder ergänze die vorhandene Datei):

```json
{
  "permissions": {
    "deny": [
      "Bash(firebase deploy:*)",
      "Bash(vercel --prod:*)",
      "Bash(vercel deploy:*)",
      "Bash(vercel env pull:*)",
      "Bash(git push:*)",
      "Bash(git reset --hard:*)",
      "Read(./.env.production)",
      "Read(./.env.production.local)"
    ]
  }
}
```

Tipps zur Ausführung:

- Starte im **Plan Mode** (Shift+Tab), damit Phase 1 garantiert nur liest.
- Der Auftrag ist für eine einzelne Session zu groß. Arbeite phasenweise und starte bei Bedarf eine neue Session mit: *"Lies audit/PROGRESS.md und audit/PLAN.md und setze den Auftrag fort."*
- Dauerhafte Regeln (Secrets nie ausgeben, keine Deployments, Baseline statt Unterdrückung) zusätzlich in die `CLAUDE.md` des Projekts übernehmen. Dann gelten sie auch für spätere Aufgaben.
