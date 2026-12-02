# Mobile hero — restore origin/main phone treatment

Date: 2026-12-02  
Status: approved for implementation planning  
Scope: phone layout only

## Problem

Hero C’s “through the mark” stage (chips + H) does not read on a phone. The H sandwiched between chips feels weird. Desktop and iPad keep Hero C; phone needs a different presentation.

## Decision

Restore the **exact** `origin/main` phone hero (option A) at **max-width: 600px only**. Do not use `origin/main`’s `1100px` cutoff — that would change iPad.

| Viewport | Hero |
|---|---|
| Monitor / desktop | Hero C (current) — unchanged |
| iPad / tablet (~601–980+) | Hero C (current) — unchanged |
| Phone (≤600px) | Restored `origin/main` centered mid + cycling done feed |

## Phone content (exact restore)

Centered column, top to bottom:

1. Eyebrow — `AI and design studio, Bengaluru` with orange dot  
2. Headline — What’s slowing your business **down?** with the orange highlight block on `down`  
3. Sub — *Pick the problem that sounds like yours. Week one we learn it. Week two we build and deploy one fix.*  
4. Stacked CTAs — Book a two-week start → Find your problem → Replay the scenes (text-style link, `data-replay`)  
5. Cycling feed — 132px-tall “Done by agent” receipts from `agentDone` in `src/data/home.ts`, same `hx-cycle` 18s track as `origin/main`

No H mark, no before/after chips, no side problem rails on phone.

## Structure

One `Hero.astro`, two presentations via CSS (and dual markup where needed):

- **Desktop / iPad:** existing `.hc*` Hero C markup and styles remain the visible hero.  
- **Phone (≤600px):** hide Hero C stage / mark / chips (and any Hero C top/foot that conflicts). Show a restored mid-column block (`.hx`-style or equivalent classes) with eyebrow, centered headline, Pick… sub, stacked CTAs, and cycling feed.

Reuse existing pieces where present:

- `agentDone` from `src/data/home.ts`  
- `[data-replay]` handler already in `src/scripts/site.ts`  
- Feed markup + `hx-cycle` keyframes from `origin/main` `Hero.astro` / `home.css`

## CSS gate

All phone-hero rules live under `@media (max-width: 600px)` (or an equivalent that does not fire at iPad widths). Do not gate this restore on `max-width: 1100px`.

Desktop/iPad Hero C container queries (~980 / stage behavior) stay as they are.

## Out of scope

- Redesigning Hero C for desktop or iPad  
- Changing homepage sections below the hero  
- Changing product copy site-wide beyond this phone hero block  
- Dual Book / meta Pick… work unless already present

## Acceptance

- At 390px width: centered eyebrow, orange-highlight `down`, Pick… sub, three stacked actions, cycling done feed; no H, no chip sandwich.  
- At 834px (iPad) and 1440px (desktop): Hero C still shows; no phone mid-column / feed layout.  
- Replay still triggers the existing scene replay behavior.  
- Light and dark themes both readable on the phone hero.  
- `prefers-reduced-motion`: feed does not cycle; show a static first (or resting) receipt.
