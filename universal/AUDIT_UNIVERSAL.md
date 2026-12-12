# AUDIT_UNIVERSAL.md — Gesamt-Audit für jedes Projekt

Stand 2026-12-12 (Modul TEILE, Fragen zu Doppelrolle, abgemeldet, Verträgen). Erstfassung 2026-12-08. Bestellt vom User: *„Der Audit-Prompt soll immer für alle Projekte gelten … muss so angelegt werden, dass es das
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
- Schreib auf: Welche Abläufe dürfen auf keinen Fall schiefgehen (Geld, Daten, Rechte)? Dort beginnst du.

{{PROFIL}}

## 2. Dann suchen, je Modul
Gehe jedes Modul durch. Je Fehlerquelle:
1. **Orte finden:** Wo könnte das hier vorkommen? Nenne Dateien. Kommt es nirgends vor: „entfällt“ mit Grund.
2. **Lesen:** den ganzen Weg, nicht nur die Fundstelle. Wer ruft auf, was passiert danach, was passiert im Fehlerfall?
3. **Widerlegen:** Versuche zu zeigen, dass es KEIN Fehler ist. Gibt es eine Absicherung an anderer Stelle?
4. **Nachstellen,** wenn möglich: Test, Emulator oder kleines Skript. Nie gegen die Live-Seite und nie mit echten Daten.

Fragen, die in jedem Modul helfen:
- Was, wenn es zweimal passiert? Gleichzeitig? In anderer Reihenfolge? Nur zur Hälfte?
- Was, wenn die Quelle weg ist? Wer hält noch eine Kopie?
- Was, wenn der Wert fehlt, leer, riesig, negativ, fremd oder veraltet ist?
- Was, wenn zwei Geräte offen sind? Wenn das Netz weg ist?
- Wer darf das nicht, und was hält ihn ab?
- Was sieht ein Konto mit zwei Rollen? Was sieht jemand, der abgemeldet ist? Was passiert mit mehr Einträgen, als eine Seite fasst?
- Wo übergeben sich zwei Teile etwas (Ereignis, Feld, Seite je Rolle)? Nennen beide es gleich?

{{MODULE}}

## 3. Werkzeuge
Führe die vorhandenen Werkzeuge wirklich aus. Ein Treffer ist ein Verdacht, kein Befund. Kein Treffer beweist nichts.
{{WERKZEUGE}}

## 4. Befunde
Je Befund:
- Kennung der Fehlerquelle aus dem Katalog, Schwere HOCH / MITTEL / NIEDRIG für DIESEN Fall
- Datei und Zeile
- Was passiert, in einem Satz, mit konkretem Ablauf: „Wenn …, dann …“
- Sicherheit: **nachgestellt**, **im Code gelesen** oder **Verdacht**
- Vorschlag zum Beheben und die Prüfung, die es künftig findet

Regeln:
- Gleiche Ursache ist ein Befund mit mehreren Stellen.
- Nichts erfinden, nichts aufblasen. „Kein Befund“ ist ein gutes Ergebnis.
- HOCH wird vor dem Bericht ein zweites Mal von vorn geprüft.
- Schlüssel und persönliche Daten nie ausgeben, nur Datei und Zeile.

## 5. Bericht
1. Das Wichtigste zuerst: höchstens fünf Befunde, in einfacher Sprache.
2. Alle Befunde, sortiert nach Schwere.
3. Tabelle je Modul: geprüft, Befunde, was NICHT geprüft wurde und warum.
4. Lücken: Fehlerquellen ohne Prüfung, sortiert nach möglichem Schaden, je mit Vorschlag.
5. Frage an den User, welche Befunde behoben werden. Nichts ungefragt beheben.
<!-- PROMPT-ENDE -->
