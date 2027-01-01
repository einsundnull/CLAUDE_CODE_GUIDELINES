# ARBEITSPLATZ_UNIVERSAL — Konten, Werkzeuge und Orte (gilt in jeder Sitzung, geladen bei Bedarf)

> **QUELLE:** `CLAUDE_CODE_GUIDELINES/universal/ARBEITSPLATZ_UNIVERSAL.md` (DIES IST DIE QUELLE)
> **STAND:** 2026-12-29 (§A6 Menü: angemeldete E-Mail, neues Konto, Windows Terminal); 2026-12-10 (§A8 langer Testlauf: Speicher, Fragen, Blöcke); 2026-12-09 (§A6 Sitzung im Projektordner, Menü „Claude-Projekt starten“); 2026-11-06 (lädt als Skill statt in jeder Sitzung); 2026-11-06 (§A5 Benutzerordner und Schlüssel); davor 2026-10-24 (NEU: Kategorie „Arbeitsplatz“ — Konto wechseln auf Zuruf, auch vom Telefon)
>
> **Diese Datei zielt nicht auf ein Projekt**, sondern auf den Arbeitsplatz des Users:
> welche Claude-Konten es gibt, wo die Werkzeuge liegen und wie Claude auf Zuruf
> handelt — auch wenn der User im Zug sitzt und nur das Telefon hat.
> Sie lädt über den Skill `konto-wechseln`, den jedes Konto sieht, in jedem Projekt. Ein Import
> kostete in jeder Sitzung rund 1 900 Token. **Der User erklärt diese Abläufe nie wieder.**
>
> Bestellt vom User am 2026-10-24: *„Sorge dafür, dass ich es vom Telefon aus und auch
> sonst nie wieder erklären muss, wie wir vorgehen müssen. […] dass du immer weisst, wo
> alle Tools und Informationen liegen, die du brauchst um auf ‚Zuruf‘ die Accounts zu
> wechseln, selbst wenn ich im Zug sitze und nicht an meinen Laptop herankomme.“*
>
> Zitier-Konvention: „ARBEITSPLATZ §n“. Getrennter Nummernraum von UNIVERSAL.

---

## §A1 Wo alles liegt  [B]

| Was | Ort |
|---|---|
| **Konten-Register (eine Quelle)** | `C:\Users\pc\Documents\Phoenix Code\project-hub\projects.json` → `accounts` (Nummer, Chrome-Profil, Konfigurationsordner, aktiv). E-Mails seit 2026-12-08 in `…\project-hub\bin\konten\emails.json`, weil `projects.json` online lesbar ist |
| **Projekt-Register** | dieselbe Datei → `projects` (id, Name, Ordner, Startprompt) |
| Eigenes Projekt (seit 2026-11-18) | id `konten` im Projekt-Register, Ordner `project-hub\bin\konten` mit CLAUDE.md |
| **Wechsel-Werkzeug** | `C:\Users\pc\Documents\Phoenix Code\project-hub\bin\konten\konto.ps1` |
| Autostart ein / aus | `…\project-hub\bin\konten\autostart-ein.ps1` / `autostart-aus.ps1` |
| Wächter (seit 2026-11-18) | `…\project-hub\bin\konten\waechter.ps1 ein / aus / status` — geplante Aufgabe „Claude-Konten-Waechter“, alle 10 min und bei der Anmeldung `konto.ps1 alle`: startet jeden fehlenden Server neu. Seit 2026-12-09: schließt zuerst ein Fenster ohne claude und versucht es höchstens alle 30 min (vorher stapelten sich Fenster, wenn ein Konto keine Fernsteuerung hat). Konto ohne Remote Control (z. B. kein Pro-Tarif): im Register `"fernsteuerung": false`, dann überspringt `alle` es. Fängt keinen Server, dessen Prozess lebt, aber die Verbindung verloren hat. |
| **Projekt am Laptop starten** (seit 2026-12-09) | Desktop „Claude-Projekt starten“ → `…\project-hub\bin\konten\projekt-starten.ps1` (Menü: Projekt, Konto) → `konto.ps1 sitzung N <projekt>`. Siehe §A6 |
| **Fenster für den User** (statt Befehle) | `…\project-hub\bin\konten\konto-ui.ps1`, Verknüpfung „Claude-Konten“ auf dem Desktop. Am Laptop verweist Claude auf das Fenster, nicht auf Befehle. |
| Konto-Seite für das Telefon | project-hub-Website https://project.easy-lang.com (Abschnitt „Account wechseln“), Quelle `project-hub/index.html` + `js/app.js` |
| Startprompts je Projekt | dieselbe Website, Knopf auf der Projektkarte; erzeugt von `project-hub/bin/startprompts.mjs` aus dem Register, nie von Hand ändern |
| Hauptordner von Claude Code | `C:\Users\pc\.claude` (= Konto 1). Weitere Konten: `C:\Users\pc\.claude-konto<N>` |
| Globale Anweisungen | `C:\Users\pc\.claude\CLAUDE.md` (die anderen Konten verweisen per `@~/.claude/CLAUDE.md` darauf); sie lädt `universal/KERN.md` |
| Laufende Server | PID-Dateien `C:\Users\pc\.claude\konten\konto<N>.pid` |
| Server und Emulatoren mit Kennung (seit 2026-12-09) | `…\CLAUDE_CODE_GUIDELINES\bin\dienste.mjs status` / `aufraeumen`, Einträge in `C:\Users\pc\.claude\dienste\`. Siehe §A7 |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe`, Profile in `%LOCALAPPDATA%\Google\Chrome\User Data\<Profil>` |
| Watchdog (WLAN) | `C:\Users\pc\Documents\CLAUDE_CODE_GUIDELINES\watchdog\` (Befehle im Projekt-Register → `watchdogs`). Autostart = geplante Aufgabe „WLAN-Watchdog“ (`register-autostart.bat`, Admin); im Fenster „Claude-Konten“ als Häkchen |

Ein neues Konto, ein neues Projekt oder ein geänderter Ort wird **im Register** eingetragen,
nicht in dieser Datei und nicht im Skript.

---

## §A2 Das Modell: jedes Konto bleibt angemeldet  [B]

1. **Ein Konto = ein Konfigurationsordner** (`CLAUDE_CONFIG_DIR`) mit eigener Anmeldung.
   Kein `claude logout` / `claude login` zum Wechseln — das trennt Remote Control und
   verlangt den Laptop.
2. **Geteilt** werden über Verzeichnis-Verbindungen (Junctions) `projects` (Gedächtnis
   und Verlauf), `skills`, `plugins`, `commands`, `agents`; `CLAUDE.md` per Verweis;
   `settings.json` als Kopie, beim Einrichten nachgezogen. Claude weiß unter jedem
   Konto dasselbe.
3. **Ein Konto = ein Chrome-Profil**, auf claude.ai mit genau diesem Konto angemeldet.
   Dann passt die Chrome-Erweiterung immer zum Konto der Sitzung.
4. **Je Konto ein Remote-Control-Server** (`claude remote-control --chrome`) im
   Projektordner. Am Telefon erscheint er in der Claude-App des jeweiligen Kontos
   (Bereich Code) als „Konto N - <Projekt>“.

---

## §A3 Auf Zuruf: „Wechsle auf Konto N“ (auch „Konto N“, „nimm Account N“)  [B]

Claude handelt **ohne Rückfrage** (vom User so bestellt) und erklärt nichts, was hier steht:

1. `powershell -NoProfile -File "C:\Users\pc\Documents\Phoenix Code\project-hub\bin\konten\konto.ps1" status`
2. `… konto.ps1 wechseln N <projekt>` — `<projekt>` ist die id des Projekts, in dem die
   Sitzung gerade arbeitet (Projekt-Register), Vorgabe `myLangSite`.
3. Dem User **einen** kurzen Block geben: „Claude-App → Konto <E-Mail> → Code →
   Sitzung ‚Konto N - <Projekt>‘“. Plus der Startprompt des Projekts
   aus dem Register (`startPrompt`), damit die neue Sitzung weiß, wo es weitergeht.
4. Vor dem Wechsel die eigene Arbeit sichern: progress-Datei und
   `WEITERMACHEN_PROMPT.txt` des Projekts auf Stand bringen — die neue Sitzung beginnt
   ohne den Kontext dieser.
5. Den Server des alten Kontos **nicht** beenden (er ist der Rückweg), außer der User
   sagt es.

**Meldet das Skript einen Fehler, gilt:**

| Meldung | Bedeutung | Was Claude tut |
|---|---|---|
| „nicht angemeldet“ / „FALSCH: …“ | Konto N hat keine Anmeldung | Ohne Laptop nicht lösbar. Sagen: „Konto N ist noch nicht eingerichtet; am Laptop einmal `konto.ps1 anmelden N`.“ Ein anderes angemeldetes Konto anbieten (aus `status`). |
| „vertraut dem Ordner … noch nicht“ | Sicherheitsfrage nie beantwortet | Ohne Laptop nicht lösbar (Claude umgeht sie nie). Am Laptop: `konto.ps1 vertrauen N <projekt>`. Anderes Projekt oder Konto anbieten. |
| „läuft schon“ | Server ist da | Nur Punkt 3 ausgeben. |
| Server „läuft“, am Telefon unsichtbar | Er wartet auf „Enable Remote Control? (y/n)“ (Befund 2026-11-18) | `konto.ps1 stop N`, dann `start N <projekt>`: Das Skript setzt seit 2026-11-18 `remoteDialogSeen` und `--spawn=same-dir`, das Fenster startet minimiert. Prüfen per Bildschirmfoto (System.Drawing), „Connected“ muss im Fenster stehen. |
| „Chrome-Profil … fehlt“ (status) | Profil nie angelegt | Wechsel geht trotzdem; Chrome-Werkzeuge fehlen bis zur Einrichtung (§A4). |

---

## §A4 Einmal je Konto, am Laptop (macht der User, Claude gibt die Befehle)  [B]

1. Im Chrome-Profil des Kontos (`konto.ps1 chrome N`): auf claude.ai mit diesem Konto
   anmelden, Claude-Erweiterung installieren/einschalten.
2. `konto.ps1 anmelden N [projekt]` (oder Knopf „Anmelden“ im Fenster) — startet
   `claude auth login` mit `BROWSER` = Starter `~/.claude/konten/browser-konto<N>.cmd`, der
   Chrome **im Profil dieses Kontos** öffnet. Der User klickt nur „Autorisieren“, **kein
   Code** (Befund 2026-10-24: über den Standard-Browser landete die Anmeldung von Konto 2
   und 3 im Profil von Konto 1 und damit beim falschen Konto; der Weg mit Code scheiterte
   am Einfügen). Im selben Fenster fragt danach Claude nach dem Ordner-Vertrauen.
   Claude kann die Anmeldung selbst starten; das Klicken bleibt beim User.
3. Weitere Projekte: `konto.ps1 vertrauen N <projekt>`.
4. Einmalig für alle: `autostart-ein.ps1` — beim Windows-Start laufen die Server aller
   angemeldeten Konten (`konto.ps1 alle`). **Das ist der Schutz für den Zug:** ist das
   Limit eines Kontos erreicht, antwortet dessen Sitzung nicht mehr und kann nichts
   mehr wechseln — dann wählt der User am Telefon einfach das andere Konto, dessen
   Server schon läuft.

Claude gibt nie Passwörter oder Codes ein und liest keine Tokens (`.credentials.json`).
Anmelden und Vertrauen bestätigt immer der User.

---

## §A6 Sitzung immer im Projektordner starten  [B]

Bestellt vom User am 2026-12-09: *„Wie kann ich dieses und andere Projekte so starten, dass die Hooks immer laufen?“*

1. **Warum:** Claude Code lädt `<Projekt>\CLAUDE.md` und `<Projekt>\.claude\settings.json` (Hooks, Rechte)
   nur aus dem Ordner, in dem die Sitzung startet. Ein `cd` mitten in der Sitzung lädt nichts nach.
   Globale Hooks (`~/.claude/settings.json`) laufen immer.
2. **Am Laptop:** Desktop „Claude-Projekt starten“ → Projekt wählen → Konto wählen (Enter = Konto 1).
   Ein Fenster öffnet Claude im Projektordner, der Startprompt aus dem Register ist die erste Nachricht.
   Ohne Menü: `konto.ps1 sitzung N <projekt>`.
   Seit 2026-12-29: Menü, Sitzung und Anmeldung laufen im Windows Terminal (die Telefon-Server nicht: sie
   brauchen PID und minimiertes Fenster). Das Menü zeigt die **wirklich angemeldete** E-Mail; gelb = weicht vom
   Register ab (nach `/login` in einer Sitzung). „N“ = neues Konto: E-Mail eingeben, in Chrome autorisieren.
   Es trägt Register und `emails.json` selbst ein; ein abgeschaltetes Konto wird über seine E-Mail wieder aktiv.
3. **Vom Telefon:** Die Server aus §A2 starten schon im Projektordner (`Invoke-Start`). Der Ordner gilt
   für die ganze Sitzung; anderes Projekt = Server mit diesem Projekt neu starten (`konto.ps1 stop N`, `start N <projekt>`).
4. **Meldet der Hook beim Start „außerhalb eines Projekts“:** Claude sagt dem User, dass die Projekt-Hooks
   fehlen, und empfiehlt den Neustart über Punkt 2, bevor Code geändert wird.
5. **Ein Ort:** Projekte, Ordner und Startprompts stehen nur im Register (§A1). Menü, Hook
   (`bin/hooks/session-start.mjs`) und `startprompts.mjs` lesen es; nichts davon hat eine eigene Liste.

---

## §A7 Server und Emulatoren mit Kennung  [B]

Grund (User 2026-12-09): Verwaiste Emulatoren und Server liefen stundenlang weiter, bremsten Klicktests und
kosteten Zeit und Token. Niemand sah, zu welchem Projekt sie gehörten.

1. **Jeder Server und Emulator, den ein Skript oder Claude startet, bekommt eine Kennung**:
   `node C:/Users/pc/Documents/CLAUDE_CODE_GUIDELINES/bin/dienste.mjs anmelden --kennung <projekt>/<name>
   --projekt <projekt> --zweck "<text>" --pid <n> [--port a,b] [--besitzer sitzung|<pid>] [--stopp "<befehl>"]`.
   Besitzer `sitzung` (Standard) = die Claude-Sitzung darüber; eine PID = der Lauf, der ihn braucht.
   Beim geordneten Beenden: `abmelden --kennung …`. Projekte rufen das aus ihren Start-Skripten auf
   (myLangSite: `bin/dienst-kennung.mjs`).
2. **Nachsehen**: `dienste.mjs status` — je Eintrag lebt / verwaist (Besitzer tot) / tot, dazu bekannte
   Dienste ohne Kennung (Firebase-Emulatoren, Functions-Laufzeit, Testserver, Android-Emulator).
3. **Aufräumen** läuft bei jedem Sitzungsstart von selbst (SessionStart-Hook, im Hintergrund):
   verwaiste Einträge werden samt Unterprozessen beendet, tote Einträge entfernt, bekannte Dienste ohne
   Kennung mit totem Elternprozess beendet. Android-Emulatoren ohne Kennung werden nur angezeigt.
   Von Hand: `dienste.mjs aufraeumen [--trocken]`. Protokoll: `C:\Users\pc\.claude\dienste\aufraeumen.log`.
4. Ein Server, den Claude von Hand startet (z. B. Vorschau-Server), wird angemeldet oder am Ende der Aufgabe beendet.
5. PIDs werden mit Startzeit gespeichert: Eine nach einem Neustart neu vergebene PID gilt als tot, nie als „lebt“.

---

## §A8 Langer Testlauf: Speicher frei machen, in Blöcken laufen  [B]

Grund (User 2026-12-10): Ein WebKit-Klicktest über alle Abläufe brach wegen Speichermangel ab; ein Test darf
deshalb nie ausgelassen werden. Testläufe sollen nicht ewig laufen. **Prozesse beendet Claude nur nach Frage.**

0. **Klicktests nur, wenn unumgänglich** (User 2027-01-01). Am Tag läuft ein Klicktest (Browser-Ablauf gegen die App) nur,
   wenn er kurz ist (pessimistisch geschätzt höchstens 5 Minuten) oder etwas extrem Sicherheitsrelevantes trifft, zum
   Beispiel Zahlungsverkehr. Alle anderen laufen nachts, damit sie die Arbeit nicht behindern; der User sagt abends
   Bescheid. Vor jedem Start die Dauer nennen, optimistisch und pessimistisch. Aufgeschobenes steht mit Befehl und Dauer
   in `WEITERMACHEN_PROMPT.txt`. Ausliefern wartet nicht auf die Nacht. Logiktests laufen wie bisher.
1. **Vorher messen**: freier RAM, Auslagerungsdatei, freier Platz auf C:, die 30 größten Prozesse
   (`Get-Process | Group-Object ProcessName`, Summe WorkingSet64). Werte in die progress-Datei.
2. **Fragen, was beendet werden darf** — einzeln je Gruppe, mit Größe und Startzeit: alte Beobachter
   (`tail -f`, `grep --line-buffered`), WSL (`wsl --shutdown`), Browser im Hintergrund (Edge, Chrome),
   andere Claude-Sitzungen, liegen gebliebene Emulatoren/Server. **Ohne Ja wird kein Prozess beendet, den der
   Lauf nicht selbst gestartet hat.** Default in der Frage: „bleibt an“.
3. **Die eigene Sitzung nie anbieten**: vorher die Elternkette des eigenen Shell-Prozesses lesen
   (`$PID` → ParentProcessId bis claude.exe). Die Remote-Control-Sitzung (`claude remote-control`) ist die
   Leitung zum Telefon und wird nie angeboten.
4. **Virenschutz**: Ausnahme nur für den Browser-Ordner des Testwerkzeugs (z. B. `%LOCALAPPDATA%\ms-playwright`),
   nach Ja des Users; braucht ein Admin-Fenster (`Start-Process -Verb RunAs`). Bestätigt über das Defender-
   Ereignis 5007, weil `Get-MpPreference` ohne Admin die Ausnahmen nicht zeigt.
5. **In Blöcken laufen** statt eines Gesamtlaufs: je Block höchstens ~10 Abläufe in einem eigenen Prozess,
   Dienste dazwischen behalten. Nach jedem Block Browser-Reste des Laufs zählen und beenden (die gehören dem
   Lauf, keine Frage nötig) und freien RAM ins Protokoll. Ausgabe in eine Datei, Lauf im Hintergrund.
6. **Zeitgrenze**: jeder Ablauf hat einen Wächter; ein Block, der doppelt so lange braucht wie gemessen, wird
   abgebrochen, als rot protokolliert, der nächste Block läuft weiter. Am Ende die behaltenen Dienste beenden.
7. Projektwerte (Blockgröße, Befehle, gemessene Dauer) stehen in der Projekt-GUIDELINES, nicht hier.

---

## §A5 Pflege  [B]

- Ändert sich der Ablauf, wird **diese Datei** geändert (Repo CLAUDE_CODE_GUIDELINES),
  danach das Skript; die Konto-Seite der project-hub-Website zeigt denselben Weg.
- `konto.ps1 status` ist der Prüfstand: angemeldet mit der richtigen E-Mail? Server?
  Chrome-Profil?
- Was ein Konto kann, steht nur im Register — kein zweites Verzeichnis der Konten
  (keine Liste der E-Mails in CLAUDE.md, Gedächtnis oder Projekten).
- Neues Projekt: Karte im Register mit `localPath` und `startPrompt` genügt. Hub-Startprompt, Menü „Claude-Projekt
  starten“ und Warnung beim Sitzungsstart lesen alle dasselbe Register (§A6).
- Der Benutzerordner `C:\Users\pc` ist kein Git-Repo. Schlüssel liegen in keinem Repo-Ordner, sondern in
  `C:\Users\pc\Documents\Schluessel-privat` (Prompt_Handling: SCHLÜSSEL UND SPERRLISTE).
