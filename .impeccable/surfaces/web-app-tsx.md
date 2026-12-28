---
version: 1
slug: "web-app-tsx"
primary_target: "web/App.tsx"
related_targets: ["web"]
---

# Surface: Druckwunsch web client (board, family view, filament, statistics, login)

Mode: Operate. Users: family members wishing prints (mostly phone browser), admin managing the queue (secondary to the mobile app).
Task: send a request in under a minute; see what to print next with which spool. Preserve every feature, API call and business rule.
Constraints: React, TypeScript, Tailwind, existing shadcn/ui components, light and dark mode, WCAG 2.2 AA.

## Direction contract

THESIS: Apple Human Interface Guidelines translated to the web: content first, chrome recedes, one tint color that means "act here". Refuses the dashboard default of tinted columns, icon-per-field metadata and a filled accent button on every card.

OWN-WORLD: Grouped system backgrounds (light #F2F2F7 ground, white cells; dark #000 ground, #1C1C1E cells), hairline separators, label/secondary/tertiary text hierarchy, system font stack (SF Pro on Apple, Geist elsewhere), continuous 10–14px radii, one burnt-orange tint (AA with white text; brighter orange with dark text in dark mode), status as small system-color dots with text.

STORY: The visitor sees the printer's state, then the queue as calm grouped lists; only the next step per request carries tint. Family members get one inset form and their requests as a list.

FIRST VIEWPORT: Translucent sticky navigation bar (wordmark left, account menu right); large title "Warteschlange" with count and the single filled "Neuer Wunsch" button; printer live strip as an inset cell; segmented control for Board/Archiv/Filament/Statistik; four columns with plain headers and white cells.

FORM: pinned whole by the user's brief. World: "Überarbeite das bestehende Web-Dashboard anhand der Designprinzipien der Apple Human Interface Guidelines … Übertrage deshalb die grundlegenden Designprinzipien sinnvoll auf das Web." Surface: "Überarbeite anschließend die Oberfläche schrittweise … Entferne keine bestehenden Funktionen." seed: none (pinned)

SIGNATURE: The live printer strip and the printing request share one progress language (thin tint track, tabular numbers), updating in place like an iOS Live Activity.
