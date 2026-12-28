# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

The companion admin app (`druckwunsch-mobile`, Expo/React Native) is a separate project with its own native
design language; it shares product truth and API with this repository.

## Users

- **Family members** (primary user of the web client): open a shared link in the browser, often on a phone,
  paste a MakerWorld link, choose color(s) and quantity, and follow the status of their own requests.
  Occasional, low-frequency use; must work without explanation.
- **Admin** (the person who owns the printer): manages the queue mainly in the mobile app, uses the web
  board as a secondary surface. Works through the board, matches colors with the loaded AMS spools,
  maintains the filament library and looks at statistics.

## Product Purpose

Druckwunsch is a self-hosted print queue for a household's 3D printing requests from MakerWorld.
It replaces "send me the link on WhatsApp" with a tidy queue tied to a real Bambu Lab printer.
Success: family members send a request in under a minute, and the admin always knows what to print next
with which spool.

## Positioning

Directly connected to the printer on the LAN: live progress, the spools actually loaded in the AMS,
automatic completion when a print finishes, and color checks per request. Built for one household,
not for a print shop.

## Operating Context

- Self-hosted via Docker (also Raspberry Pi), SQLite, single server serves API and web client.
- Sign-in with a name plus a shared family code or the admin code; no accounts or passwords per person.
- Status flow: wish list (saved) → new → accepted → printing → done → collected, plus rejected/archive.
- Requests may need several colors when the MakerWorld print profile is multicolor (AMS).

## Capabilities and Constraints

- UI language is German only; code symbols are English.
- Web stack: React, TypeScript, Tailwind CSS, shadcn/ui components (prefer existing ones).
- Existing data sources, API calls and business logic must be preserved during visual work.
- Light and dark mode are both required.
- MakerWorld data comes from an unofficial API and may be missing (no image, no color count).

## Evidence on Hand

- Screenshots in `docs/screenshots/` (admin board, filament, statistics, family mobile, login).
- Demo data via `scripts/demo.ts`. No real testimonials or usage numbers exist; do not invent any.

## Product Principles

1. The fastest path is the default: paste link, pick color, send.
2. Show the printer's real state; never imply something is loaded or done when it isn't.
3. Calm, family-friendly tool, not an industrial dashboard.
4. Every feature stays available on a phone.

## Accessibility & Inclusion

WCAG 2.2 AA as the baseline; no further product-specific requirements confirmed.
