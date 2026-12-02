# LogicHuddle website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current one-page LogicHuddle site with the scroll-experience design, as a static Astro site that builds and is ready for the existing Cloudflare Pages workflow.

**Architecture:** Content lives in `src/data`. Shared chrome (nav, contact, footer) wraps every page. The homepage is one column of section components. Problem, services, how-we-work, about, and contact are routes. Visuals are ported from the design HTML into responsive CSS. They are not screenshots and not a zoomed 1440px artboard.

**Tech Stack:** Astro 5.18 (already installed), TypeScript, plain CSS, Vitest. No Tailwind. No new runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-01-logichuddle-site-design.md`

## Global Constraints

- Visual and copy source is the spec. Do not invent prices, phone numbers, street addresses, LinkedIn URLs, case studies, or FAQ answers.
- Menu problem order in the spec is canonical.
- Brand orange `#F7931E`. Text on orange `#121210`. Small orange text uses existing `--or-text`.
- Fonts stay Geist and Geist Mono. Keep the theme boot script and `lh-theme`.
- Email `hello@logichuddle.com`. Site `https://logichuddle.com`.
- Contact submit is a `mailto:` built from the fields. No fetch, no form service.
- No Call control. No LinkedIn control unless `site.linkedin` is a non-empty https URL.
- Map links are the two Google URLs in the spec. The drawn map is decorative.
- Address string stays `Address line, Bengaluru 5600XX`.
- `prefers-reduced-motion: reduce` turns off decorative animation.
- Bengaluru clock uses `Asia/Kolkata`.
- `npm test` and `npm run build` pass at the end of every task.
- Do not rewrite `docs/deploy.md` or `.github/workflows/deploy.yml`.
- Work on branch `v1`. Do not push.

---

### Task 1: Content data and tests

**Files:**
- Create: `src/data/problems.ts`
- Create: `src/data/services.ts`
- Create: `src/data/offers.ts`
- Create: `src/data/pages.ts`
- Modify: `src/data/site.ts`
- Create: `src/data/content.test.ts`
- Create: `vitest.config.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: nothing
- Produces:
  - `site` from `src/data/site.ts`: `{ name, email, mailto, address, hours, linkedin, mapsSearch, mapsDirections, reviewsSearch }`
  - `problems` from `src/data/problems.ts`: `Problem[]` with `{ n, slug, group, title, fix, lede, href }`
  - `problemBySlug(slug: string): Problem | undefined`
  - `layers` from `src/data/services.ts`: `Layer[]` with `{ id, code, name, summary, items: { n, name, text }[] }`
  - `offers` from `src/data/offers.ts`: `Offer[]` with `{ n, kicker, name, chips, text, fit }`
  - `faqs` on the page modules that need them: `{ q, a }[]` and every `a` is non-empty

- [ ] **Step 1: Add Vitest**

Add to `package.json` scripts: `"test": "vitest run"`.
Add devDependency `vitest` at the current major compatible with Node on this machine (Vitest 3).
Add `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
});
```

- [ ] **Step 2: Write the failing test**

`src/data/content.test.ts` asserts:

- `problems` has length 11, unique slugs, and `problems[1].slug === 'company-brain'`
- every `href` is `/problems/` plus the slug
- `problemBySlug('company-brain')?.title` is `Leadership waits days for answers.`
- `layers` codes are `L1` `L2` `L3` `L4` and item counts are 4, 12, 2, 2
- `offers` has length 5 and every offer has a non-empty `fit`
- company-brain FAQ has exactly one item and that item's `a` includes `first week`
- how-we-work FAQ has exactly one item and that item's `q` is `What does the first week cost?`
- `site.address` is `Address line, Bengaluru 5600XX`
- `site.linkedin` is `''`

- [ ] **Step 3: Run the test and confirm it fails**

Run: `npm test`
Expected: FAIL because the modules do not exist yet.

- [ ] **Step 4: Implement the data**

`src/data/site.ts` replaces the old capability catalog. Keep the email.

```ts
export const site = {
  name: 'LogicHuddle',
  email: 'hello@logichuddle.com',
  mailto: 'mailto:hello@logichuddle.com',
  address: 'Address line, Bengaluru 5600XX',
  hours: 'Mon to Fri, 10 to 7',
  linkedin: '',
  mapsSearch: 'https://www.google.com/maps/search/?api=1&query=LogicHuddle+Bengaluru',
  mapsDirections: 'https://www.google.com/maps/dir/?api=1&destination=Bengaluru',
  reviewsSearch: 'https://www.google.com/search?q=LogicHuddle+Bengaluru+reviews',
};
```

Problem titles, groups, fixes, and slugs are the table in the spec. Ledes:

- `old-software`: `We move your software to a modern stack one module at a time and upgrade it as we go. Your business keeps running the whole way.`
- `company-brain`: `We build one knowledge base from your documents, data and conversations. Leaders ask in plain words and get an answer with its sources.`
- `operations`: `We map how work moves through your business, redesign the slow parts and put agents on the repetitive handoffs. Operations run with less chasing.`
- `documents`: `We start with this problem and show you working software in a week.`
- `reporting`: `We start with this problem and show you working software in a week.`
- `support`: `We start with this problem and show you working software in a week.`
- `sales`: `We start with this problem and show you working software in a week.`
- `ai-quality`: `We start with this problem and show you working software in a week.`
- `your-people`: `AI changes how work gets done, and how products and systems get built. We work inside your team so they change with it, and spend their time on the work that matters.`
- `engineering`: `We start with this problem and show you working software in a week.`
- `getting-started`: `We start with this problem and show you working software in a week.`

Service items are the 20 names and one-line descriptions in the spec's Services section (the extracted `Services.dc.html` copy). Layer summaries:

- L1 Foundation: `Your data, tools and rules, connected. Everything else runs on this.`
- L2 AI Engines: `Agents that each do one job well, on top of the foundation.`
- L3 Quality & Feedback: `Tests and monitoring that keep every agent accurate after launch.`
- L4 Adoption: `Training and playbooks so your people use what we build.`

Offers, in order, from `Main.dc.html` section `s4`:

1. kicker `01 · Start here`, name `One-week prototype`, chips `Your data`, `5 days`, `Working software`, text `Working software on one of your problems in five days, built on your own data.`, fit `Good fit if you want proof before you commit`
2. kicker `02 · One problem`, name `Problem fixes`, chips `Documents`, `Reporting`, `Support`, `Company brain`, text `A fixed-scope project for one problem, from prototype to production.`, fit `Good fit if one problem costs you the most`
3. kicker `03 · Closest`, name `Embedded engineers`, chips `In your team`, `Custom AI systems`, text `Our engineers join your team, learn your workflows and build AI systems around them.`, fit `Good fit if you have no AI engineers in-house`
4. kicker `04 · Alongside`, name `Integration`, chips `Your stack`, `Our process`, text `Your engineers keep building. We add AI products and our delivery process to your stack.`, fit `Good fit if your engineers need to move faster`
5. kicker `05 · One job`, name `Ready-made tools`, chips `Sales`, `Marketing`, `Operations`, text `Tools for one sales, marketing or operations job, built on open-source software.`, fit `Good fit if one job needs automating now`

`src/data/pages.ts` exports `brainFaq` and `howFaq` with the single answered pair from the spec, plus `week` (the five How we work days) and `beliefs` (the three About beliefs, copy from the spec extraction).

Remove exports that only the old homepage used (`layers` of capabilities, `teams`, `ways`, `steps`, `sectors`, `EMAIL`, `MAILTO`) once nothing imports them. Task 1 may leave `index.astro` importing them. If so, keep temporary re-exports until Task 8, and note that in the commit message. Prefer updating broken imports in the same task if the edit is a one-line stub so `npm run build` still passes.

- [ ] **Step 5: Run tests and build**

Run: `npm test && npm run build`
Expected: both PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.ts src/data
git commit -m "$(cat <<'EOF'
Add the content model for the scroll-experience site.

EOF
)"
```

---

### Task 2: Shared chrome

**Files:**
- Modify: `src/layouts/Base.astro`
- Modify: `src/components/Nav.astro`
- Modify: `src/components/Footer.astro`
- Create: `src/components/Contact.astro`
- Create: `src/components/Offers.astro`
- Create: `src/components/Clock.astro`
- Modify: `src/scripts/site.ts`
- Modify: `src/styles/global.css` (shared controls only: buttons, nav, menu, footer, contact, offers)

**Interfaces:**
- Consumes: `site`, `problems`, `offers`
- Produces: `<Nav />`, `<Footer />`, `<Contact options={...} />`, `<Offers />` used by later pages

- [ ] **Step 1: Nav**

Desktop links: Problems, Services, How we work, About. Problems opens a panel with all 11 (`P/0n · group`, title, fix) and a side card: "Not sure which one?" / "Start with a one-week prototype." / the spec's five-day sentence / Book a call. Phone: a full-screen menu matching `MenuPhone.dc.html`. Active link follows the current path. Book a call goes to `/contact`. Theme button stays.

- [ ] **Step 2: Contact, offers, footer, clock**

`Contact.astro` props: `options: { value: string; label: string }[]`. Form fields from the spec. Submit handler in `site.ts` builds:

`mailto:hello@logichuddle.com?subject=One-week prototype&body=...`

with name, email, company, selected option, and the message. Map and review links use `site`.

`Offers.astro` renders the five offers. Wide layout: a strip opens on hover and on focus-within. Narrow layout, under 800px: cards stacked open.

`Footer.astro` renders Project, Retainer, the three columns, the live clock, and the wordmark. Problems column links to `documents`, `reporting`, `support`, and `/problems`.

`Clock.astro` renders `<time data-clock>` and `site.ts` updates it every second in `Asia/Kolkata`, format `HH:mm:ss`.

- [ ] **Step 3: Verify**

Run: `npm test && npm run build`
Expected: PASS. Old homepage may still be the index. That is fine until Task 3.

- [ ] **Step 4: Commit**

```bash
git add src/layouts src/components src/scripts src/styles
git commit -m "$(cat <<'EOF'
Add the shared nav, contact block, offers, and footer.

EOF
)"
```

---

### Task 3: Homepage

**Files:**
- Create: `src/components/home/Hero.astro`
- Create: `src/components/home/OldSoftware.astro`
- Create: `src/components/home/CompanyBrain.astro`
- Create: `src/components/home/Operations.astro`
- Create: `src/components/home/YourPeople.astro`
- Create: `src/components/home/ProblemList.astro`
- Create: `src/components/home/Stack.astro`
- Create: `src/components/home/HowWeWorkStrip.astro`
- Modify: `src/pages/index.astro`
- Create: `src/styles/home.css`

**Interfaces:**
- Consumes: `problems`, `layers`, `Nav`, `Footer`, `Contact`, `Offers`
- Produces: `/` matching the scroll order in the spec

- [ ] **Step 1: Build the sections**

Port structure and copy from `Main.dc.html`. Hero left rail and right rail use the artboard sentences, duplicated once in the DOM for the infinite scroll, not twelve hand-copied cards. Each problem card in section 6 links to that problem's `href`. Stack names come from `layers`.

CSS lives in `src/styles/home.css`, imported by `index.astro`. Sections stack in one column under 800px. Animations are CSS. The reduced-motion rule kills them.

Delete the old section usage from `index.astro` (`Capabilities`, `Picker`, `Ways`, `Process`, `Sectors`).

- [ ] **Step 2: Verify**

Run: `npm test && npm run build`
Expected: PASS. `dist/index.html` contains `What's slowing your` and `See all 11 problems`.

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro src/components/home src/styles/home.css
git commit -m "$(cat <<'EOF'
Build the homepage as one scroll.

EOF
)"
```

---

### Task 4: Problem pages

**Files:**
- Create: `src/pages/problems/index.astro`
- Create: `src/pages/problems/[slug].astro`
- Create: `src/components/problems/ProblemPage.astro`
- Create: `src/data/brain.ts` (company-brain-only blocks: sources, thread, steps, outcomes)
- Create: `src/styles/page.css`

**Interfaces:**
- Consumes: `problems`, `problemBySlug`, `brainFaq`, `week`, `Contact`, `Footer`, `Nav`
- Produces: `/problems` and `/problems/<slug>` for all 11 slugs. Unknown slug calls `Astro.redirect('/problems')`.

- [ ] **Step 1: List page**

`/problems` lists all 11 with group, title, and fix, each linking to its page.

- [ ] **Step 2: Detail template**

`company-brain` renders the extra sections from `ProblemBrain.dc.html` using `src/data/brain.ts`. Copy is the copy extracted into the spec, including the Northline answer and the four-day thread. Other slugs render the short skeleton from the spec. `old-software`, `operations`, and `your-people` reuse the homepage visual component for that story. Related links are previous and next in `problems`, except `company-brain`, whose related links are operations, reporting, and getting-started, as drawn.

- [ ] **Step 3: Verify**

Run: `npm test && npm run build`
Expected: PASS. `dist/problems/company-brain/index.html` contains `4% cap from April`. `dist/problems/index.html` contains all 11 titles.

- [ ] **Step 4: Commit**

```bash
git add src/pages/problems src/components/problems src/data/brain.ts src/styles/page.css
git commit -m "$(cat <<'EOF'
Add the problem index and eleven problem pages.

EOF
)"
```

---

### Task 5: Services, How we work, About, Contact

**Files:**
- Create: `src/pages/services.astro`
- Create: `src/pages/how-we-work.astro`
- Create: `src/pages/about.astro`
- Create: `src/pages/contact.astro`
- Create: `src/components/pages/PageHero.astro`

**Interfaces:**
- Consumes: `layers`, `offers`, `howFaq`, `beliefs`, `week`, `site`, shared chrome
- Produces: the four routes in the spec, each ending in `Contact` and `Footer`

- [ ] **Step 1: Pages**

Section order is the order in the spec. Services select on the contact form lists service names (`Pick a service` placeholder). Other pages list problem titles. About includes the Design / Build / Ship stack with the invoice and eval lines from `About.dc.html`, the three beliefs, the one-studio points, and the clock line `Working with teams in India and abroad.` plus `Our hours overlap with India, the Gulf and Europe, and we keep a few hours for US mornings.`

- [ ] **Step 2: Verify**

Run: `npm test && npm run build`
Expected: PASS. Dist contains `services/index.html`, `how-we-work/index.html`, `about/index.html`, `contact/index.html`.

- [ ] **Step 3: Commit**

```bash
git add src/pages/services.astro src/pages/how-we-work.astro src/pages/about.astro src/pages/contact.astro src/components/pages
git commit -m "$(cat <<'EOF'
Add services, how we work, about, and contact.

EOF
)"
```

---

### Task 6: Remove the old homepage and check the build

**Files:**
- Delete if unused: `src/components/Capabilities.astro`, `src/components/Picker.astro`, `src/components/Ways.astro`, `src/components/Process.astro`, `src/components/Sectors.astro`, `src/components/Hero.astro`
- Modify: `src/styles/global.css` (delete rules that only those components used)
- Modify: `src/scripts/site.ts` (delete the team picker)
- Modify: `README.md` so the first deploy paragraph points at `docs/deploy.md`

**Interfaces:**
- Consumes: the pages from Tasks 3–5
- Produces: a tree with no imports of the deleted components

- [ ] **Step 1: Delete dead code**

Search for each deleted component name and for `teams`. Nothing in `src` may still import them.

- [ ] **Step 2: Verify**

Run: `npm test && npm run build`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add -A src README.md
git commit -m "$(cat <<'EOF'
Remove the old homepage sections.

EOF
)"
```
