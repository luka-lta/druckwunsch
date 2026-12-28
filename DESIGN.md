---
name: Druckwunsch
description: A household 3D-print queue in the Apple HIG idiom, translated to the web.
colors:
  tint: "#b5420b"
  tint-foreground: "#ffffff"
  grouped-ground: "#f2f2f7"
  cell: "#ffffff"
  label: "#1d1d1f"
  secondary-label: "#636369"
  fill: "#ebebf0"
  fill-pressed: "#e5e5ea"
  separator: "#e0e0e6"
  field-stroke: "#d6d6dd"
  destructive: "#d70015"
  status-new: "#0a5bd8"
  status-accepted: "#5251c9"
  status-done: "#1f7a35"
  warning: "#a35200"
  chart-neutral: "#7c7c82"
  material-bar: "rgb(242 242 247 / 0.78)"
typography:
  large-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    letterSpacing: "-0.018em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body-emphasis:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.006em"
  footnote:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Geist Variable', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  segment: "7px"
  segmented-track: "9px"
  field: "10px"
  control: "12px"
  control-lg: "16.8px"
  cell-group: "16.8px"
  pill: "9999px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.tint-foreground}"
    typography: "{typography.footnote}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, #b5420b, black 8%)"
  button-tinted:
    backgroundColor: "rgb(181 66 11 / 0.10)"
    textColor: "{colors.tint}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-tinted-hover:
    backgroundColor: "rgb(181 66 11 / 0.15)"
  button-secondary:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-ghost:
    textColor: "{colors.secondary-label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label}"
  button-destructive:
    backgroundColor: "rgb(215 0 21 / 0.10)"
    textColor: "{colors.destructive}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  input:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "4px 12px"
    height: "40px"
  input-focus:
    backgroundColor: "{colors.cell}"
  cell-group:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.label}"
    rounded: "{rounded.cell-group}"
  request-row:
    padding: "14px 16px"
  request-row-compact:
    padding: "12px"
  segmented-control:
    backgroundColor: "rgb(29 29 31 / 0.07)"
    rounded: "{rounded.segmented-track}"
    padding: "2px"
    height: "36px"
  segmented-control-selected:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.label}"
    rounded: "{rounded.segment}"
  badge-tint:
    backgroundColor: "rgb(181 66 11 / 0.12)"
    textColor: "{colors.tint}"
    typography: "{typography.label}"
    height: "20px"
  status-label:
    textColor: "{colors.secondary-label}"
    typography: "{typography.label}"
  nav-bar:
    backgroundColor: "{colors.material-bar}"
    height: "52px"
  progress-track:
    backgroundColor: "{colors.fill}"
    rounded: "{rounded.pill}"
    height: "4px"
---

# Design System: Druckwunsch

## Overview

**Creative North Star: "The Grouped List"**

Druckwunsch borrows the Apple Human Interface Guidelines and brings them to the browser. Content comes first and the chrome stays quiet. Screens are made of grouped inset lists on a cool grey ground. White cells sit on that ground, hairlines separate the rows, and text falls into three tiers: label, secondary label and placeholder. One burnt-orange tint means "act here". It colours the next step, live print progress, the caret and the focus ring. Everything else is neutral.

Density is moderate and phone-first. Family members mostly arrive on a phone browser, so every row is readable at one column. The admin board widens to four columns only at the `xl` breakpoint, and below that it switches columns with a segmented control. The interface is calm and family-friendly. It rejects the dashboard defaults the build replaced: tinted columns, an icon on every metadata field, and a filled accent button on every card.

Light and dark mode are equal citizens. Dark mode follows iOS: a true-black ground, `#1c1c1e` cells and a brighter system orange with dark text. It is not an inverted light theme. The companion Expo app (`druckwunsch-mobile`) uses the same tint and semantic colour values.

**Key Characteristics:**
- Grouped inset lists (white cells on `#f2f2f7`) instead of free-floating cards
- Inset hairline separators that start after the thumbnail, never full-bleed borders
- One tint for action and live progress; status shown as system-colour dots with text
- System font stack with negative tracking that tightens as size grows
- A translucent, blurred sticky navigation bar that content scrolls under
- Continuous radii from 7px (segments) to about 17px (cell groups)

## Colors

A neutral, very slightly cool grey world with one warm tint and a set of accessible system status colours. Every foreground meets WCAG AA on the surface it sits on.

### Primary
- **Burnt Orange Tint** (tint): the only colour that means "act here". It fills the single primary button per view ("Neuer Wunsch"), tints the next-step button in a row at 10% (`button-tinted`), fills progress indicators and marks the printing status. It also drives focus rings, the text caret and text selection (24% mix). Its contrast is 5.6:1 with white text and 4.9:1 on the ground. In dark mode it becomes system orange `#ff9f0a` with `#1c1c1e` text (8.3:1).

### Secondary
- **Status system colours**: these exist only as status dots, icon tiles (12% wash) and their text. They never fill a surface.
  - **Accessible Blue** (status-new): new request, printer "preparing". Dark `#409cff`.
  - **Accessible Indigo** (status-accepted): accepted and scheduled. Dark `#7d7aff`.
  - **Accessible Green** (status-done): done. It is also the `success` colour for a finished print. Dark `#30d158`.
  - **Printing** reuses the tint, so live work and action speak with one voice.
  - **Collected** and **saved** reuse the secondary label grey.
- **Signal Red** (destructive): rejection, failure and destructive actions, always as a 10% wash with red text, never a solid red fill. Dark `#ff6961`.
- **Amber** (warning): paused prints and colour mismatches. Dark `#ffb340`.

### Neutral
- **Grouped Ground** (grouped-ground): the page background (systemGroupedBackground). Dark `#000000`.
- **Cell White** (cell): cell groups, cards, popovers and the selected segment. Dark `#1c1c1e` (popovers `#2c2c2e`).
- **Label** (label): primary text. Dark `#f5f5f7`.
- **Secondary Label** (secondary-label): metadata, captions, counts and status text. At least 4.9:1 on the ground, cells and fills. Dark `#a1a1a6`.
- **Tertiary Fill** (fill): input fields, secondary buttons, hover backgrounds and the progress track. Dark `#2c2c2e`.
- **Pressed Fill** (fill-pressed): avatar backgrounds and accent hover. Dark `#3a3a3c`.
- **Hairline** (separator): row separators and the nav bar's bottom edge (at 70%). Dark `#2c2c2e`.
- **Field Stroke** (field-stroke): dashed empty-state outlines and disabled field washes. Dark `#3a3a3c`.
- **Chart Neutral** (chart-neutral): data bars. Statistics stay grey, and real filament colours appear only as small swatch dots.

### Named Rules
**The One Tint Rule.** The tint marks action and live progress only. Each view has at most one filled tint button. The next step inside a list row uses the 10% tinted button, and data, headers and columns never carry the tint.

**The Dot-Plus-Word Rule.** Status is always an 8px system-colour dot followed by its German label in secondary-label text. Colour never carries the meaning alone, and status never becomes a filled pill or a tinted column.

**The Grey Data Rule.** Chart bars use the neutral chart grey. A real filament colour may appear only as a 12px swatch dot beside its name.

## Typography

**Display Font:** the system stack: -apple-system / SF Pro Text on Apple devices, Geist Variable elsewhere, then system-ui
**Body Font:** the same stack
**Label/Mono Font:** none distinct (monospace appears only in the hex colour field of the filament dialog)

**Character:** one family carries everything, as in Apple's own apps. Hierarchy comes from weight and size steps, plus tracking that tightens as text grows. The ramp runs from -0.006em for body text to -0.022em for the large title.

### Hierarchy
- **Large Title** (700, 1.75rem, rising to 2rem from `sm`; line-height 1.25): one per view. It names the current area ("Warteschlange", "Archiv", the login wordmark) and is followed by a secondary-label subtitle with counts.
- **Headline** (700, 1.25rem): section headings in the family view ("Neuer Druckwunsch" and the request-list sections).
- **Title** (600, 1.0625rem): card titles and the nav-bar wordmark (tracking -0.015em). It drops to 0.9375rem in small cards.
- **Body Emphasis** (600, 0.9375rem): request titles in rows, board column headers and the printer state line.
- **Body** (400, 0.9375rem, line-height 1.4): the base text size for the whole document. Inputs use it from `md` up and 16px below, which prevents iOS zoom.
- **Footnote** (400, 0.8125rem): row metadata joined with " · ", colour lists, progress readouts and segmented-control labels. Buttons use 0.875rem (0.8125rem at `sm`).
- **Label** (500, 0.75rem): the text beside a status dot and badges.

### Named Rules
**The Tabular Numbers Rule.** Every live or counted number uses tabular figures: progress percentages, remaining time, layers, temperatures, column counts and statistics. Numbers must not jitter when they update.

**The Sentence-Case Rule.** Labels are written in German sentence case. There are no uppercase tracked labels and no eyebrows above titles; the large title stands alone.

## Layout

The admin view sits in a `max-w-7xl` container and the family view in a narrower column. Side gutters are 16px, rising to 24px from `sm`. The top padding is 24px. The vertical rhythm between blocks on a view is 24px: title, printer strip, then the tab area. Inside a tab it is 16px, and between the groups in a column it is 8px.

The admin view stacks four elements: a large title with the single primary button aligned to its baseline, the printer status strip as one inset cell, a segmented control for Board/Archiv/Filament/Statistik, then the board itself. From `xl` the board is a four-column grid (gap 16px), and each column scrolls on its own up to the viewport height minus the bar. Below `xl`, one column shows at a time and a second segmented control switches between them, each segment with its count. The search field is 288px wide from `sm` and full width below.

Rows use 16px horizontal and 14px vertical padding, or 12px all round in the compact board variant. Content blocks inside a row stack with 4px gaps. Empty states are a dashed field-stroke outline with centred footnote text.

## Elevation & Depth

Depth comes mostly from tone: white cells on a grey ground, and in dark mode grey cells on black. Shadows stay almost invisible. A raised cell gets a hair-thin double shadow that defines its edge in light mode. In dark mode that shadow becomes a 4% white ring, because shadows do not read on black. Floating elements (the login app tile and the shared elevation token) get a soft, deep shadow. The navigation bar shows depth through material: 78% translucent ground, `backdrop-blur-xl` and a 150% saturation boost, so content stays visible as it scrolls under.

### Shadow Vocabulary
- **Raised** (`box-shadow: 0 1px 2px rgb(0 0 0 / 0.04), 0 1px 1px rgb(0 0 0 / 0.03)`; dark `0 0 0 1px rgb(255 255 255 / 0.04)`): every cell group and card at rest.
- **Floating** (`box-shadow: 0 8px 24px rgb(0 0 0 / 0.12), 0 2px 6px rgb(0 0 0 / 0.06)`; dark `0 12px 32px rgb(0 0 0 / 0.6), 0 0 0 1px rgb(255 255 255 / 0.06)`): surfaces that hover above the page.
- **Selected Segment** (`box-shadow: 0 1px 3px rgb(0 0 0 / 0.1), 0 1px 1px rgb(0 0 0 / 0.04)`): the active segment in a segmented control. It is the one shadow that signals state.

### Named Rules
**The Tone-First Rule.** Separate surfaces by background tone first, then a hairline, and only then a shadow. Nothing at rest gets more than the raised shadow.

## Shapes

Corners are continuous and get larger as the surface grows. The radius scale derives from a 0.75rem base (`--radius`):
- 7px for a selected segment
- 9px for the segmented track
- 10px for fields and icon tiles
- 12px for default buttons
- about 17px (1.05rem) for cell groups, cards and large buttons
- full rounding for dots, avatars, progress tracks and the account button

Thumbnails are square with rounded corners. The login app tile uses an 18px squircle-like radius.

There are no visible borders on cells. Separation comes from inset hairlines. A row's 1px separator starts after the thumbnail: 104px from the left in regular rows, 72px in compact rows. It spans to the right edge and is hidden on the first row. Fields have no stroke at rest. They are filled, and only gain the tint border and ring on focus.

### Named Rules
**The Inset Hairline Rule.** Rows inside a group are divided by a 1px separator-colour line that begins where the text column begins, never under the leading thumbnail, and never above the first row.

## Components

### Buttons
Quiet and iOS-like: no outline by default, a fill that dims on press.
- **Shape:** gently rounded (12px). Small buttons drop to 10–12px and large ones rise to about 17px. Heights are 24/32/36/44px for xs/sm/default/lg.
- **Primary:** tint fill with white text, 14px horizontal padding, medium weight. Used once per view.
- **Hover / Focus / Active:** hover darkens the fill by an 8% black oklab mix (dark mode: 10% white). Focus draws a tint border plus a 3px ring at 40% tint. On press, opacity drops to 70%, as in UIKit highlight. Disabled sits at 40% opacity.
- **Tinted:** a 10% tint wash with tint text (15% on hover). This is the next-step action inside list rows ("Annehmen", "Druck starten", "Fertig").
- **Secondary:** a tertiary-fill background with label text.
- **Ghost:** secondary-label text with no fill. It gains the tertiary fill and label colour on hover. Used for toolbar and menu triggers.
- **Destructive:** a 10% red wash with red text, never a solid red.

### Chips
- **Badge:** 20px tall, 10px radius, 12px medium text, 6px horizontal padding. The default is a 12% tint wash with tint text. The secondary variant uses the tertiary fill with secondary-label text, and the destructive variant uses a red wash. Badges carry row hints such as whether a colour is loaded in the AMS.

### Cards / Containers
- **Cell Group (RequestGroup):** a Card with no internal gap or padding that holds rows separated by inset hairlines, like an iOS inset grouped list. This is the main container on every list view.
- **Corner Style:** about 17px.
- **Background:** cell white (dark `#1c1c1e`).
- **Shadow Strategy:** the raised shadow only (see Elevation & Depth).
- **Border:** none. A footer gets a top hairline.
- **Internal Padding:** 16px, or 12px for the small size.

### Inputs / Fields
- **Style:** a filled field, as in iOS search bars and form cells. The background is the tertiary fill with no stroke, the radius is 10px, the height is 40px and the horizontal padding is 12px. Placeholders use secondary-label colour. Text areas follow the same rules with 10px vertical padding and grow with their content.
- **Focus:** the background switches to cell white, and a tint border and 3px tint ring at 50% appear.
- **Error / Disabled:** errors get a destructive border with a 3px ring at 20% red. Disabled fields get a field-stroke wash at 50% opacity.
- **Search variant:** on the board, the search field sits on a 7% label-colour wash instead of the fill. That matches the segmented control beside it, so the two controls read as one toolbar.

### Navigation
- **Navigation Bar:** sticky, 52px tall and translucent: 78% ground colour (dark: 72% `#161617`), heavy backdrop blur and a 150% saturation boost, with a 70% hairline at the bottom. The left side holds the tint box glyph plus the "Druckwunsch" wordmark in Title weight. The right side holds a pill-shaped ghost account button with a 28px initials avatar, which opens a menu for theme (Hell/Dunkel/System) and sign-out.
- **Segmented Control:** a 36px track filled with a 7% label-colour wash (12% in dark mode), 9px radius and 2px inset. Segments are 13px medium text at 70% label colour. The selected segment is a cell-white pill with a 7px radius and the selected-segment shadow (dark: `#636366`). It is used for top-level areas and, below `xl`, for board columns with counts.

### Status Label
- An 8px round dot in the status system colour, a 6px gap, then the German status label in 12px medium secondary-label text. It can take focus and shows a tooltip explaining the status to family members. In board column headers, the dot sits beside the Body Emphasis column name and its count.

### Live Progress (Signature Component)
- The printer strip and the printing request share one progress language, which updates in place like an iOS Live Activity. It is a 4px full-round track in the tertiary fill with a tint indicator that animates its transform over 500ms on `cubic-bezier(0.22, 1, 0.36, 1)`. Beneath it sits a tabular footnote readout ("42 % · noch 1 h 5 min").
- The **Printer Status Strip** is a small Card laid out in a row. On the left is a 36px icon tile with a 10px radius and a 12% wash of the state colour (tint for printing, blue for preparing, amber for paused, green for finished, red for failed, neutral fill for idle/offline). Next to it are the state line in Body Emphasis and the job name in secondary label. The right side shows the percentage in semibold tabular figures. It is an `aria-live` status region.

### Request Row
- A leading 72px thumbnail (48px compact). Next to it sits a text column: the title in Body Emphasis, clamped to two lines, which turns tint on hover and shows a fading external-link glyph. Below the title come footnote lines in secondary label: requester · quantity · date, the colours, and job/grams. Then the optional live progress, badges, the note in quotes at 80% label colour, and finally the actions, where at most one is tinted.

## Do's and Don'ts

### Do:
- **Do** build list views as cell groups: white (dark `#1c1c1e`) rounded groups on the grouped ground, with inset hairlines between rows.
- **Do** keep the tint for action and live progress. Use one filled tint button per view and the 10% tinted variant for the next step in a row.
- **Do** show status as an 8px system-colour dot plus its German label.
- **Do** use tabular figures for every number that updates or is counted.
- **Do** tighten tracking as type grows (-0.006em at body, -0.01em at titles, -0.022em at the large title).
- **Do** design dark mode as its own iOS-style palette: a true-black ground, raised grey cells, and brighter system colours with dark text on the tint.
- **Do** honour reduced motion. The build collapses all animation and transition durations.

### Don't:
- **Don't** tint board columns or column headers. The status dot in the header is the only colour.
- **Don't** put an icon on every metadata field. Join metadata as plain footnote text with " · ".
- **Don't** put a filled tint button on every row or card.
- **Don't** colour chart bars with the tint or with status colours. Data stays neutral grey.
- **Don't** draw full borders around cells or rows. Use tone, inset hairlines and the raised shadow.
- **Don't** use uppercase tracked labels or eyebrows above titles.
