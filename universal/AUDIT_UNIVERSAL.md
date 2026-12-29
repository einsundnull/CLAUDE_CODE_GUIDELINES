# AUDIT_UNIVERSAL.md — Gesamt-Audit für jedes Projekt

Stand 2026-12-29 (Suchen und Widerlegen getrennt, Bedrohungsmodell). 2026-12-12 (Audit des Audits: Schwere-Skala §U6, Register, CI-Beweis, Deploy-Paket, Browser-Server-Vertrag; vorher am selben Tag Modul TEILE). Erstfassung 2026-12-08. Bestellt vom User: *„Der Audit-Prompt soll immer für alle Projekte gelten … muss so angelegt werden, dass es das
Projekt scannt und dann sucht, welche Audits dafür angewendet werden müssen.“*
Gilt für ein Audit auf Zuruf („mach ein Audit“, „Gesamt-Audit“, „Audit Modul X“). Das kleine Audit nach jeder PD bleibt in
`Prompt_Handling.txt`. Werkzeuge und CI neu einrichten: `assets/audit-prompts/…_ANGEPASST.md`.

## §U1 Aufbau: eine Quelle, drei Schichten  [B]

| Schicht | Ort | Inhalt |
|---|---|---|
| Katalog | `universal/audit/katalog-1.mjs`, `katalog-2.mjs`, `werkzeuge.mjs` | Fehlerquellen mit Namen, Erkennen, Vermeiden, Prüfen; je Modul die Erkennungszeichen |
| Scanner | `bin/audit-profil.mjs` | liest ein Projekt, wählt Module, gibt den fertigen Prompt aus |
| Projekt | `<Projekt>/doc/audit/audit-projekt.json` | was nur hier gilt: Kontext, eigene Fehlerquellen, Befehle, Abdeckung, Module an/aus mit Grund |

Nichts davon wird kopiert. Der Katalog bleibt frei von Projektnamen und Schlüsseln: die Lern-Seite daraus ist öffentlich.

## §U2 Ablauf  [A]

1. `node C:/Users/pc/Documents/CLAUDE_CODE_GUIDELINES/bin/audit-profil.mjs --root "<Projekt>"` zeigt, welche Module gelten und warum.
2. Stimmt das Profil? Der Scanner sieht nur Muster. Fehlt ein Modul oder ist eines falsch: in `audit-projekt.json` mit Grund eintragen.
3. `… --prompt` gibt den Prompt unten aus, gefüllt mit genau diesen Modulen. Nur ein Teil: `--module GLEICH,GELD`.
   Viele Module: je Sitzung zwei bis vier, zuerst die mit dem größten Schaden. `--kurz` macht den Prompt kleiner.
4. Nach dem Audit: Abdeckung in `audit-projekt.json` nachführen. `… --luecken` zeigt, was nicht oder nur teilweise geprüft ist.

Kein `audit-projekt.json` da: Das Audit läuft trotzdem, mit den allgemeinen Modulen. `… --neu` schreibt eine leere Vorlage.

## §U3 Katalog pflegen  [A]

1. Ein neuer Fehler, der in kein Modul passt, wird ein Eintrag: allgemein in den Katalog, projekteigen nach `eigene` im Projekt.
2. Maßstab: Könnte ein anderes Projekt diesen Fehler auch haben? Ja → Katalog.
3. Jeder behobene Fehler nennt seine Fehlerart (WEB §37, Modul TEILE, oder eine andere Kennung) und beantwortet: Welche Prüfung hätte ihn gefunden? Fehlt sie, wird sie gebaut und war einmal rot (PRÜFSTAND §S1).
4. Danach `node bin/audit-profil.mjs --check` und die Lern-Seite neu erzeugen (`--seite <datei>`).

## §U4 Abdeckung ehrlich bewerten  [A]

`gut` = eine Prüfung läuft regelmäßig und hat den Fehler (oder eine Gegenprobe) schon einmal gefunden. `teilweise` = nur einzelne Stellen oder
nur von Hand. `fehlt` = keine Prüfung. `entfaellt` = kann hier nicht vorkommen, mit Grund. Jedes `gut` und `teilweise` nennt eine Datei, die es
gibt; `--check` prüft das. Ohne Beleg gilt `fehlt`.

## §U5 Der Prompt  [A]

Der Text zwischen den Marken ist die Vorlage. `{{…}}` füllt der Scanner. Änderungen nur hier.

<!-- PROMPT-ANFANG -->
# Audit: {{PROJEKT}}

Du prüfst dieses Projekt auf Fehler. Du änderst keinen Code, bis der User die Befunde gesehen hat.

## 1. Erst verstehen
- Lies die Regeln des Projekts (CLAUDE.md, Abschnitt „Einstieg“) und die offene Befundliste. Was dort steht, ist kein neuer Befund.
- Prüfe das Profil unten. Der Scanner sieht nur Muster im Code. Fehlt ein Modul oder passt eines nicht, sag es und begründe es.
- Lies das Bedrohungsmodell des Projekts (`doc/Bedrohungsmodell.md`): Wem vertraut die App, wer greift an, was ist kein Befund? Fehlt es,
  schreib zuerst einen Entwurf (höchstens eine Seite) und zeig ihn dem User.
- Schreib auf: Welche Abläufe dürfen auf keinen Fall schiefgehen (Geld, Daten, Rechte)? Dort beginnst du.

{{PROFIL}}

## 2. Dann suchen, je Modul
Gehe jedes Modul durch. Je Fehlerquelle:
1. **Orte finden:** Wo könnte das hier vorkommen? Nenne Dateien. Kommt es nirgends vor: „entfällt“ mit Grund.
2. **Lesen:** den ganzen Weg, nicht nur die Fundstelle. Wer ruft auf, was passiert danach, was passiert im Fehlerfall?
3. **Aufschreiben, nicht aussortieren:** Jeder Verdacht kommt mit Datei, Zeile und „Wenn …, dann …“ in eine Kandidatenliste, auch ein
   schwacher. Widerlegt wird erst in Abschnitt 4. Wer beim Suchen schon urteilt, lässt echte Fehler still weg.

Fragen, die in jedem Modul helfen:
- Was, wenn es zweimal passiert? Gleichzeitig? In anderer Reihenfolge? Nur zur Hälfte?
- Was, wenn die Quelle weg ist? Wer hält noch eine Kopie?
- Was, wenn der Wert fehlt, leer, riesig, negativ, fremd oder veraltet ist?
- Was, wenn zwei Geräte offen sind? Wenn das Netz weg ist?
- Wer darf das nicht, und was hält ihn ab?
- Was sieht ein Konto mit zwei Rollen? Was sieht jemand, der abgemeldet ist? Was passiert mit mehr Einträgen, als eine Seite fasst?
- Wo übergeben sich zwei Teile etwas (Ereignis, Feld, Seite je Rolle, Aufruf vom Browser an den Server mit seinen
  Daten-Feldern, Feld in der Datenbank-Regel)? Nennen beide es gleich?
- Was geht beim Ausliefern wirklich mit? Ein Deploy aus dem lokalen Ordner nimmt auch Dateien, die Git ignoriert.

{{MODULE}}

## 3. Werkzeuge
Führe die vorhandenen Werkzeuge wirklich aus. Ein Treffer ist ein Verdacht, kein Befund. Kein Treffer beweist nichts.
Sieh im Protokoll der CI nach, dass jede Prüfung dort wirklich lief (ihre eigene Ausgabe, nicht nur „grün“). Übersprungen
ist nicht bestanden (PRÜFSTAND §S6).
{{WERKZEUGE}}

## 4. Dann widerlegen, getrennt vom Suchen
Erst wenn die Kandidatenliste fertig ist. Am besten prüft ein frischer Blick ohne den Verlauf der Suche (neue Sitzung nach „/clear“, oder ein
Unteragent, wenn der User das erlaubt): Er bekommt nur die Liste, das Bedrohungsmodell und den Code, nicht die Begründungen des Suchers.
1. **Widerlegen:** Versuche zu zeigen, dass es KEIN Fehler ist. Gibt es eine Absicherung an anderer Stelle? Nenne Datei und Zeile dafür.
2. **Nachstellen,** wenn möglich: Test, Emulator oder kleines Skript. Nie gegen die Live-Seite und nie mit echten Daten.
3. **Urteil:** bestätigt, widerlegt (mit Beleg) oder offen. „Offen“ bleibt als Verdacht im Bericht. Die Zahl der widerlegten wird genannt.

## 5. Befunde
Je Befund:
- Kennung der Fehlerquelle aus dem Katalog, Schwere HOCH / MITTEL / NIEDRIG für DIESEN Fall (Skala in §U6)
- Datei und Zeile
- Was passiert, in einem Satz, mit konkretem Ablauf: „Wenn …, dann …“
- Sicherheit: **nachgestellt**, **im Code gelesen** oder **Verdacht**
- Vorschlag zum Beheben und die Prüfung, die es künftig findet

Regeln:
- Gleiche Ursache ist ein Befund mit mehreren Stellen.
- Jeder Befund kommt in das Befund-Register des Projekts, auch ein sofort behobener (mit Prüfung). Die progress-Datei
  allein reicht nicht: sonst zeigt das Register „HOCH 0“, während ein HOCH nur im Fließtext steht.
- Nichts erfinden, nichts aufblasen. „Kein Befund“ ist ein gutes Ergebnis.
- HOCH wird vor dem Bericht ein zweites Mal von vorn geprüft.
- Schlüssel und persönliche Daten nie ausgeben, nur Datei und Zeile.

## 6. Bericht
1. Das Wichtigste zuerst: höchstens fünf Befunde, in einfacher Sprache.
2. Alle Befunde, sortiert nach Schwere.
3. Tabelle je Modul: geprüft, Befunde, was NICHT geprüft wurde und warum.
4. Lücken: Fehlerquellen ohne Prüfung, sortiert nach möglichem Schaden, je mit Vorschlag.
5. Frage an den User, welche Befunde behoben werden. Nichts ungefragt beheben.
<!-- PROMPT-ENDE -->

## §U6 Schwere: eine Skala für alle Befunde  [A]

Regeln hängen an der Schwere (HOCH wird zweimal geprüft, NIEDRIG darf je nach Projekt ohne Rückfrage behoben werden).
Darum gilt eine feste Skala. Maßgeblich ist der schlimmste realistische Ablauf, nicht der schlimmste denkbare.

| Schwere | Schaden, wenn es passiert | und Wahrscheinlichkeit |
|---|---|---|
| **HOCH** | Geld falsch oder verloren, fremde Daten lesbar oder änderbar, Rechte umgangen, Schlüssel offen, Daten weg | kann ein Nutzer oder Angreifer auslösen, ohne Sonderwissen |
| **HOCH** | ein Kernablauf (Anmelden, Buchen, Zahlen) geht für alle nicht | sicher, sobald es eintritt |
| **MITTEL** | wie HOCH, aber nur mit seltener Bedingung (Wettlauf, Zeitzone, zwei Geräte) oder mit begrenztem Betrag | selten, aber ohne Zutun des Betreibers |
| **MITTEL** | ein Ablauf zeigt Falsches oder hängt, ohne Datenverlust; stille Grenze; Fehler wird verschluckt | regelmäßig |
| **NIEDRIG** | Darstellung, Text, toter Code, Doppeltes, Tempo; kein falscher Wert gespeichert | beliebig |
| **HINWEIS** | Verdacht eines Werkzeugs, noch nicht gelesen; Verbesserung ohne Fehler | — |

1. Im Zweifel die höhere Stufe, mit einem Satz, warum.
2. Ein Befund eines Werkzeugs, der nicht gelesen wurde, ist HINWEIS, nie NIEDRIG. Erst Lesen gibt ihm eine Stufe.
3. „Akzeptiert“ (bewusst nicht behoben) steht mit Grund und einem Datum für die nächste Prüfung im Register.

Beleg: myLangSite bis 2026-12-12. Die Stufen waren nirgends beschrieben, weder hier noch im Projekt. Das Register
sortierte 133 Befunde in vier Stufen ohne Maß, und die offene Frage „NIEDRIG ohne Rückfrage beheben?“ hing an einem
Wort, das niemand festgelegt hatte.
