# assets/audit-prompts — Vorlagen und Archiv der Audit-Prompts

Angelegt 2026-12-04 auf Wunsch des Users. Keine Regeldatei: die Regeln stehen in
`universal/Prompt_Handling.txt` („CODE-AUDIT NACH JEDER PD“). Hier liegen die Prompts dazu.

| Datei | Was |
|---|---|
| `BISHERIGE_AUDIT_PROMPTS.md` | Alle bisherigen Audit-Prompts aller Projekte, mit Quelle und Muster |
| `2026-12-04_Pruefstrecke_ORIGINAL.md` | Prüfstrecken-Prompt, wie der User ihn mitbrachte (unverändert) |
| `2026-12-04_Pruefstrecke_ANGEPASST.md` | Dieselbe Prüfstrecke, an unsere Regeln angepasst, mit Abgleich-Tabelle. **Diese benutzen.** |

Welchen Prompt wofür:

- Nach jeder PD: kein Prompt nötig, die Regel in Prompt_Handling.txt greift.
- **Gesamt-Audit oder ein Thema, jedes Projekt: `universal/AUDIT_UNIVERSAL.md`** (seit 2026-12-08). `node bin/audit-profil.mjs --root <Projekt> --prompt`
  scannt das Projekt und füllt den Prompt. Frühere Runden zum Nachlesen: `BISHERIGE_AUDIT_PROMPTS.md` 1.7/1.8.
- Werkzeuge, CI, Befundliste und Wettlauf-Tests einrichten: `…_ANGEPASST.md`.

Pflege: Ein neuer Audit-Prompt kommt mit Datum, Projekt, Quelle und Wortlaut in
`BISHERIGE_AUDIT_PROMPTS.md`. Ein mitgebrachter Prompt wird als `_ORIGINAL` abgelegt und vor der
Benutzung als `_ANGEPASST` abgeglichen.
