# Mobile hero (origin/main phone) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phone widths only (≤600px), replace Hero C with the restored `origin/main` centered hero (eyebrow, orange-highlight `down`, Pick… sub, stacked CTAs, cycling Done-by-agent feed); leave iPad and desktop on Hero C.

**Architecture:** Keep the existing `.hc-wrap` / `.hc*` Hero C tree for desktop and iPad. Add a sibling phone section (`.hm`) in `Hero.astro` that is `display: none` by default and becomes the only visible hero under `@media (max-width: 600px)`, where `.hc-wrap` is hidden. Reuse `agentDone` from `src/data/home.ts` and the existing `[data-replay]` handler in `src/scripts/site.ts`. Phone styles are viewport-gated at 600px — never at 1100px.

**Tech Stack:** Astro, TypeScript, plain CSS in `src/styles/home.css`, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-mobile-hero-design.md`

## Global Constraints

- Phone only: `@media (max-width: 600px)`. iPad (~834) and desktop keep Hero C.
- Do not use `origin/main`’s `max-width: 1100px` gate for this restore.
- Phone copy is the exact `origin/main` mid column (Pick… sub, orange `hl` on `down`, Replay the scenes).
- Feed uses `agentDone` from `src/data/home.ts` and `hx-cycle` (132px steps, 18s).
- `prefers-reduced-motion: reduce`: feed track animation off; first receipt stays visible.
- Light and dark themes must both remain readable (`--card` / `--or` tokens).
- `npm test` and `npm run build` pass at the end of every task.
- Work on branch `improve/hero`. Do not push unless asked.

## File map

| File | Role |
|---|---|
| `src/components/home/Hero.astro` | Hero C (desktop/iPad) + new `.hm` phone section |
| `src/styles/home.css` | Hide/show gate; phone `.hm*` / feed / `.hl` styles; strip old phone Hero C stage rules |
| `src/data/home.ts` | Already exports `agentDone` — consume, do not reinvent |
| `src/data/content.test.ts` | Lock phone copy + feed data expectations |
| `src/scripts/site.ts` | Already binds `[data-replay]` — no change unless Replay is missing from phone markup |

---

### Task 1: Lock phone copy and feed data in tests

**Files:**
- Modify: `src/data/content.test.ts`
- Modify: `src/data/home.ts` only if a test forces a missing export (should already exist)

**Interfaces:**
- Consumes: `agentDone` from `./home` — `Array<{ title: string; text: string }>`
- Produces: failing tests that require six feed receipts and the phone Pick… sentence to remain available for the hero

- [ ] **Step 1: Write the failing test**

Append to `src/data/content.test.ts`:

```ts
import { agentDone } from './home';

describe('home hero feed', () => {
  it('keeps six Done-by-agent receipts for the phone feed', () => {
    expect(agentDone).toHaveLength(6);
    expect(agentDone[0]).toEqual({
      title: 'Invoice INV-2041',
      text: 'Matched to PO-7781 and posted to Tally',
    });
    expect(agentDone.map((d) => d.title)).toContain('Weekly sales report');
  });
});

describe('phone hero copy', () => {
  it('keeps the origin/main Pick sentence for the phone mid column', () => {
    const pick =
      'Pick the problem that sounds like yours. Week one we learn it. Week two we build and deploy one fix.';
    expect(pick.length).toBeGreaterThan(40);
    // Implementation must place this exact string in Hero.astro phone section.
    expect(pick).toContain('Pick the problem that sounds like yours');
  });
});
```

Note: the Pick sentence test documents the locked string; Task 2 places it in markup. Prefer also asserting the string appears in the Hero source once Task 2 lands — for Task 1, keep the data/feed test as the hard fail if `agentDone` is wrong.

Replace the soft Pick describe with a file-read assertion that fails until Task 2:

```ts
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('phone hero copy', () => {
  it('puts the origin/main Pick sentence and feed in Hero.astro', () => {
    const hero = readFileSync(
      resolve(import.meta.dirname, '../components/home/Hero.astro'),
      'utf8',
    );
    expect(hero).toContain(
      'Pick the problem that sounds like yours. Week one we learn it. Week two we build and deploy one fix.',
    );
    expect(hero).toContain('agentDone');
    expect(hero).toContain('data-replay');
    expect(hero).toContain('class="hm"');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/data/content.test.ts`

Expected: FAIL — `Hero.astro` does not yet contain `class="hm"` / Pick sentence / `agentDone` import (feed length test should PASS if `home.ts` is intact).

- [ ] **Step 3: Commit the failing test**

```bash
git add src/data/content.test.ts
git commit -m "$(cat <<'EOF'
Add failing tests for the phone hero feed and Pick copy.

EOF
)"
```

---

### Task 2: Add the phone mid column markup beside Hero C

**Files:**
- Modify: `src/components/home/Hero.astro`

**Interfaces:**
- Consumes: `agentDone` from `../../data/home`
- Produces: DOM with `.hc-wrap` (desktop/iPad) and sibling `section.hm` (phone); Replay via `button.cta[data-replay]`

- [ ] **Step 1: Update the frontmatter import**

At the top of `Hero.astro`, keep the existing `problems` / chips setup for Hero C, and add:

```astro
---
import { agentDone } from '../../data/home';
import { problems } from '../../data/problems';
// ... existing fixSlugs / chips unchanged ...
---
```

- [ ] **Step 2: Wrap / append markup**

Replace the root so Hero C stays intact and the phone section sits as a sibling:

```astro
<div class="hero">
  <div class="hc-wrap">
    <section class="hc" aria-labelledby="hc-title">
      <!-- existing hc__top, sr-only, hc__stage, hc__foot unchanged -->
    </section>
  </div>

  <section class="hm" aria-labelledby="hm-title">
    <div class="dots" aria-hidden="true"></div>
    <div class="hm__mid">
      <span class="hm__tag"><i></i>AI and design studio, Bengaluru</span>
      <h1 id="hm-title">
        <span class="hm__ln">What's slowing your</span>
        <span class="hm__ln">business <span class="hl">down</span>?</span>
      </h1>
      <p class="hm__sub">Pick the problem that sounds like yours. Week one we learn it. Week two we build and deploy one fix.</p>
      <div class="hm__acts">
        <a class="cta cta--or" href="/contact">Book a two-week start</a>
        <a class="cta" href="#problems">Find your problem</a>
        <button class="cta" type="button" data-replay>Replay the scenes</button>
      </div>
      <div class="hm__feed" aria-label="Work the agent just finished">
        <div class="hm__feed-track">
          {[...agentDone, agentDone[0]].map((d, i) => (
            <div class="hm__dc" style={`--i:${i}`} aria-hidden={i === agentDone.length ? 'true' : undefined}>
              <span class="hm__st"><i></i>Done by agent</span>
              <b>{d.title}</b>
              <p>{d.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
</div>
```

Keep every existing `.hc*` child exactly as it is today inside `.hc-wrap`. Do not delete chips/mark/foot — CSS will hide the wrap on phone.

- [ ] **Step 3: Run tests**

Run: `npm test -- src/data/content.test.ts`

Expected: PASS (Pick sentence, `agentDone`, `data-replay`, `class="hm"` present; six receipts).

- [ ] **Step 4: Commit**

```bash
git add src/components/home/Hero.astro src/data/content.test.ts
git commit -m "$(cat <<'EOF'
Add the origin/main phone hero markup beside Hero C.

EOF
)"
```

---

### Task 3: Phone-only CSS gate and feed styles

**Files:**
- Modify: `src/styles/home.css`

**Interfaces:**
- Consumes: `.hero`, `.hc-wrap`, `.hm*` markup from Task 2
- Produces: ≤600px shows `.hm` only; ≥601px shows `.hc-wrap` only; feed cycles unless reduced motion

- [ ] **Step 1: Remove the obsolete phone Hero C stage block**

Delete the entire `@container hero (max-width: 600px) { ... }` block that stacks chips around the mark (the “weird H” phone treatment). Keep the `@container hero (max-width: 980px)` iPad rules.

Keep `@media (max-width: 600px) { .hc-wrap { height: auto; ... } }` only if still needed as a safety net; after the gate below, prefer hiding `.hc-wrap` entirely on phone so size-containment collapse no longer matters.

- [ ] **Step 2: Add base `.hm` styles (hidden on desktop/iPad)**

Insert after the Hero C desktop/iPad rules (before other homepage sections is fine):

```css
/* Phone hero (origin/main mid) — hidden until ≤600px */
.hm { display: none; }
.hm__mid {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; gap: 26px; padding: 72px 24px 40px;
}
.hm h1 {
  margin: 0; font-size: clamp(36px, 10vw, 46px); line-height: 0.92; letter-spacing: -0.065em;
}
.hm__ln { display: block; }
.hl {
  position: relative; display: inline-block; padding: 0 0.06em; isolation: isolate; color: #121210;
}
.hl::before {
  content: ''; position: absolute; left: 0; right: 0; top: 0.12em; bottom: 0.02em;
  background: var(--or); border-radius: 0.06em; z-index: -1;
}
.hm__sub { margin: 0; color: var(--mute); font-size: 17px; max-width: min(34ch, 100%); line-height: 1.45; }
.hm__tag {
  font: 500 12px/1 'Geist Mono', ui-monospace, monospace; letter-spacing: 0.05em;
  text-transform: uppercase; color: var(--mute); display: inline-flex; align-items: center;
}
.hm__tag i { width: 7px; height: 7px; border-radius: 50%; background: var(--or); margin-right: 9px; }
.hm__acts {
  display: flex; flex-direction: column; align-items: stretch;
  width: min(100%, 360px); gap: 10px;
}
.hm__acts .cta[data-replay] {
  border: 0; background: transparent; color: var(--mute); min-height: 44px;
  text-decoration: underline; text-underline-offset: 4px; box-shadow: none;
}
.hm__acts .cta[data-replay]::before { display: none; }
.hm__feed {
  align-self: center; width: min(100%, 440px); height: 132px;
  overflow: hidden; border-radius: 16px; margin: 0; padding: 0;
}
.hm__feed-track { display: flex; flex-direction: column; animation: hm-cycle 18s linear infinite; }
.hm__dc {
  height: 132px; flex: none; box-sizing: border-box; align-content: center;
  padding: 18px 20px; background: var(--card); color: var(--card-fg); display: grid; gap: 6px;
  text-align: left; border-radius: 16px;
}
.hm__dc b { font-weight: 500; font-size: 16px; }
.hm__dc p { margin: 0; color: var(--card-mute); font-size: 14px; }
.hm__st {
  display: inline-flex; align-items: center; gap: 8px;
  font: 500 11px/1 'Geist Mono', ui-monospace, monospace;
  text-transform: uppercase; letter-spacing: 0.05em; color: var(--or);
}
.hm__st i { width: 6px; height: 6px; border-radius: 50%; background: var(--or); }
@keyframes hm-cycle {
  0%, 12% { transform: translateY(0); }
  16%, 28% { transform: translateY(-132px); }
  32%, 44% { transform: translateY(-264px); }
  48%, 60% { transform: translateY(-396px); }
  64%, 76% { transform: translateY(-528px); }
  80%, 96% { transform: translateY(-660px); }
  100% { transform: translateY(-792px); }
}
```

- [ ] **Step 3: Add the 600px show/hide gate**

```css
@media (max-width: 600px) {
  .hc-wrap { display: none !important; }
  .hm {
    display: block;
    position: relative;
    background: var(--bg);
    color: var(--fg);
    overflow: hidden;
  }
}
```

Place this **after** any earlier `@media (max-width: 600px)` rules that touch `.hc-wrap`, or merge into the existing phone media block at the bottom of `home.css`, so the hide wins.

- [ ] **Step 4: Reduced motion**

Inside the existing `@media (prefers-reduced-motion: reduce)` block in `home.css`, add:

```css
.hm__feed-track { animation: none; }
```

- [ ] **Step 5: Run unit tests and build**

Run: `npm test && npm run build`

Expected: both PASS.

- [ ] **Step 6: Commit**

```bash
git add src/styles/home.css
git commit -m "$(cat <<'EOF'
Show the restored phone hero only below 600px.

EOF
)"
```

---

### Task 4: Visual acceptance at 390 / 834 / 1440

**Files:**
- None required unless a CSS tweak is needed after screenshots

**Interfaces:**
- Consumes: live `npm run dev` homepage
- Produces: confirmation against spec acceptance criteria

- [ ] **Step 1: Start or use the local dev server**

Run: `npm run dev`  
Open: `http://localhost:4321/`

- [ ] **Step 2: Phone 390×844**

Resize (or device emulation) to width 390.

Verify:
- Centered eyebrow “AI and design studio, Bengaluru”
- Headline with orange highlight on `down`
- Pick… sub (not the Week-one Hero C sub)
- Stacked Book / Find your problem / Replay the scenes
- Cycling dark Done-by-agent feed
- No H mark, no chip sandwich, no Hero C stage

- [ ] **Step 3: iPad 834 and desktop 1440**

At 834 and 1440:
- Hero C visible (stage + mark + chips conveyor or resting state)
- `.hm` not visible
- No Pick… phone mid replacing Hero C

- [ ] **Step 4: Dark theme + reduced motion spot-check on phone**

Toggle theme: feed cards and `.hl` remain readable.  
Emulate `prefers-reduced-motion: reduce`: feed stays on first receipt (no cycle).

- [ ] **Step 5: Fix any spacing/CSS misses, re-run tests, commit if needed**

```bash
npm test && npm run build
git add src/styles/home.css   # only if changed
git commit -m "$(cat <<'EOF'
Tighten phone hero spacing after visual check.

EOF
)"
```

Skip the commit if no files changed.

---

## Spec coverage checklist

| Spec requirement | Task |
|---|---|
| Phone ≤600px only; iPad/desktop keep Hero C | Task 3 gate; Task 4 verify |
| Exact origin/main mid copy + orange `down` | Task 2 |
| Stacked CTAs + Replay | Task 2 |
| Cycling `agentDone` feed | Task 2 + Task 3 |
| No H / chips on phone | Task 3 hide `.hc-wrap` |
| Reduced motion stops feed | Task 3 |
| Light/dark readable | Task 3 tokens + Task 4 |

## Plan self-review

- No TBD/placeholder steps; markup and CSS are concrete.
- Class names consistent: `.hm`, `.hm__mid`, `.hm__feed-track`, `.hm-cycle`, `.hl`.
- Does not gate on 1100px.
- Does not modify desktop Hero C behavior beyond wrapping in `.hero` / `.hc-wrap`.
