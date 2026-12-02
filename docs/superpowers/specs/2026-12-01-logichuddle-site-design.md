# LogicHuddle website, from the scroll-experience design

**Date:** 2026-12-01
**Branch:** `v1`
**Visual source:** `/Users/sid/Downloads/LogicHuddle scroll experience-project`

The design files are the visual and copy source. This spec turns them into pages, data, and a Cloudflare Pages deploy. It does not redesign the site.

## Intent

LogicHuddle is an AI and design studio in Bengaluru. The site is a short tour: a visitor picks the problem that sounds like theirs, sees that problem fixed as a small animation, and can book a one-week prototype. Every menu item is its own page. The same top menu, contact block, and footer appear on every page.

## Goals

- Rebuild the marketing site on the existing Astro app so it matches the exported artboards.
- One homepage scroll, then Problems, Services, How we work, About, and Contact.
- Eleven problem pages. The company-brain page uses the drawn artboard. The other ten use the same page skeleton and only copy that already exists in the design.
- Light theme by default, with the existing dark theme and the moon/sun toggle kept.
- Phone layout stacks each section in one column, following `HomePhone.dc.html` and `MenuPhone.dc.html`.
- Static build. GitHub Actions uploads `dist/` to Cloudflare Pages. Cloudflare does not build the site.

## Non-goals

- No Tailwind. Stay on Astro 5 and the plain CSS already in `src/styles/global.css`.
- No new backend, form vendor, or database.
- No invented case studies, prices, phone numbers, street addresses, LinkedIn URLs, or FAQ answers that are not in the design.
- No second homepage. The old capability-picker page is replaced.

## Constraints

- Site URL in `astro.config.mjs` stays `https://logichuddle.com`.
- Email is `hello@logichuddle.com`.
- Brand orange is `#F7931E`. Text on orange is `#121210`. Orange used as small text on a light background is `#a85400` (`--or-text`).
- Fonts stay Geist and Geist Mono, loaded as they are in `src/layouts/Base.astro`.
- Menu problem order is canonical. The homepage "the problem" rail in `Main.dc.html` numbers six cards differently. Ignore that numbering. Use the menu order below.
- Address line stays the design placeholder `Address line, Bengaluru 5600XX` until a real address is edited in `src/data/site.ts`.
- `prefers-reduced-motion: reduce` disables decorative animation.
- Bengaluru clock uses `Asia/Kolkata` and updates every second. It is not the frozen `08:24:16` from the artboard.

## Information architecture

| Route | Source artboard | Purpose |
| --- | --- | --- |
| `/` | `Main.dc.html`, `HomePhone.dc.html` | One scroll |
| `/problems` | menu "See all problems" | List of all 11 |
| `/problems/[slug]` | `ProblemBrain.dc.html` for `company-brain`; same skeleton for the rest | One problem |
| `/services` | `Services.dc.html` | 20 services in 4 layers, then how to buy |
| `/how-we-work` | `HowWeWork.dc.html` | Prototype, project, retainer |
| `/about` | `About.dc.html` | Studio, beliefs, Bengaluru |
| `/contact` | contact section shared by the inner pages | Form, map, email |

Nav, from `Menu.dc.html`:

- Problems (dropdown of the 11, plus "See all problems" to `/problems`)
- Services → `/services`
- How we work → `/how-we-work`
- About → `/about`
- Theme toggle
- Book a call → `/contact`

Phone menu, from `MenuPhone.dc.html`: full-screen list. Problems expands and shows the first six fixes plus "See all 11 problems". Services, How we work, and About are links. Book a call and `hello@logichuddle.com · Bengaluru` sit at the bottom.

## Problems

Menu copy is the title. The fix name is the link label.

| n | slug | group | title | fix |
| --- | --- | --- | --- | --- |
| 01 | `old-software` | Old software | Our core system runs on an old stack. | Modernize legacy software |
| 02 | `company-brain` | Leadership | Leadership waits days for answers. | A company brain |
| 03 | `operations` | Operations | Work stalls between teams. | Smoother operations |
| 04 | `documents` | Back office | Invoices and forms typed by hand. | Document automation |
| 05 | `reporting` | Reporting | The same report, built by hand every week. | Automated reporting |
| 06 | `support` | Support | Support answers the same questions all day. | AI support agents |
| 07 | `sales` | Sales | Leads go cold because follow-ups slip. | Sales and lead automation |
| 08 | `ai-quality` | AI quality | Our AI feature gives a different answer every time. | Reliable AI features |
| 09 | `your-people` | Your people | We bought AI tools, but the work looks the same. | Your people, working differently |
| 10 | `engineering` | Engineering | Engineers spend days on boilerplate. | Autonomous software development |
| 11 | `getting-started` | Getting started | We know we need AI, not where it pays off. | AI readiness audit |

`company-brain` includes the drawn sections: hero with the three sources and the Northline answer, "Sound familiar?" with the four-day thread, "How it works" (connect, index, keep access, ask), "Your first week" Monday to Friday, "What you get", the one FAQ that has an answer, related problems P/03, P/05, and P/11, then contact and footer.

These FAQ questions appear in the artboard with no answer paragraph. Do not invent answers. Leave them out:

- Which tools can it read?
- Is our data safe?
- What does it cost?
- Do we need our own engineers?
- Who owns the code?
- Can our engineers work with you?
- What if the problem is too big for a week?
- Do you sign an NDA?

The only FAQ answers that ship are the ones with a paragraph in the artboard:

- Company brain: "How long until it works?" → "You see working answers in the first week. A full rollout across teams usually takes four to eight weeks."
- How we work: "What does the first week cost?" → "A fixed price, agreed before we start. If the prototype doesn't help, you don't continue."

The other ten problem pages use this skeleton and no extra story:

1. Crumb `Problems / {group}`, H1 = title, lede = one sentence already used for that problem on the homepage where one exists, otherwise the fix name plus "We start with this problem and show you working software in a week."
2. If the homepage already drew a visual for that problem (`old-software`, `operations`, `your-people`), reuse that visual. Otherwise show the title, the fix, and a text list of what the first week is. Do not draw a new fictional product UI.
3. "Your first week" uses the How we work week (Mon pick one problem, Tue connect your data, Wed first working version, Thu your team tests it, Fri demo and plan).
4. Related problems: the previous and next item in the menu, wrapping at the ends.
5. Contact and footer.

Homepage hero rails keep the artboard sentences, which are longer than the menu titles. Those sentences live on the hero only.

## Homepage scroll

Top to bottom, from `canvas.json` and `Main.dc.html`:

1. Hero. Problems drift up on the left. Finished agent work drifts down on the right. Headline: "What's slowing your business down?" Actions: "Book a one-week prototype" (`/contact`) and "Find your problem" (`/problems`).
2. Old software. Dark card. Four modules move from old stack to new stack. The business keeps running.
3. Company brain. The Northline question, three sources, the answer with citations.
4. Operations. Five steps. "Waits on email" swaps to "Agent hands off". Stats: 5 people → 1 person, 4 handoffs → 0 handoffs, your team still approves.
5. Your people. Four tiles: daily work, the right tool, time on routine work, autonomous software development.
6. The problem. "The work grows faster than the team." Cards for all 11 problems in menu order, each linking to its page. Button "See all 11 problems".
7. The stack. Four layers, L1 Foundation through L4 Adoption, with the service names from `Services.dc.html`.
8. What we sell. Five offers. On a wide screen, hovering or focusing a strip opens it. On a narrow screen they are open cards. Offers: One-week prototype, Problem fixes, Embedded engineers, Integration, Ready-made tools. Copy is the copy in `Main.dc.html` section `s4`.
9. How we work. Four boxes: week one, the next few weeks, three to six months, all along.
10. Contact.
11. Footer. Project and Retainer, Bengaluru clock, link columns, the wordmark.

## Services, How we work, About

Follow the extracted section order in each artboard.

Services: hero, L1 Foundation (4), L2 AI Engines (12), L3 Quality and Feedback (2), L4 Adoption (2), then the same five offers, then contact and footer. Service names and one-line descriptions are the ones in `Services.dc.html`. Use "and" in running text. The artboard's "&" in a service name may stay inside that name ("Governance & Guardrails", "Quality & Feedback", "Data & Analytics Agent", "Recruiting & HR Automation").

How we work: hero with the W1 / W2 / M3 timeline, "Your first week", "The path", "Three rules on every project", the five offers, the one answered FAQ, contact, footer.

About: hero "An AI and design studio in Bengaluru." with the Design / Build / Ship stack, three beliefs, "One studio, start to finish.", the Bengaluru clock and the hours sentence, contact, footer.

## Contact block

On every page, and alone at `/contact`.

Fields: Name, Work email, Company, The problem (a select), What's happening. The select lists the 11 problem titles, except on `/services`, where it lists the 20 service names. The artboard's typed sample "Priya Raman" is placeholder text, not a value.

Submit does not post to a server. It opens `mailto:hello@logichuddle.com` with a subject and a body built from the fields. The line "Or write to hello@logichuddle.com" stays, as a real mailto link.

Map: the drawn map is decorative. "Open in Google Maps" links to `https://www.google.com/maps/search/?api=1&query=LogicHuddle+Bengaluru`. "Directions" links to `https://www.google.com/maps/dir/?api=1&destination=Bengaluru`. Zoom controls are not interactive. There is no phone number in the design, so there is no Call control. "Reviews" links to `https://www.google.com/search?q=LogicHuddle+Bengaluru+reviews`. "Website" links to `/`.

## Footer

Two offers: Project, Retainer. Columns: Problems (Documents, Reporting, Support, All 11), Studio (Services, How we work, About, Contact), Write (`hello@logichuddle.com`). LinkedIn is omitted until `site.linkedin` is a non-empty URL. The clock is live. The giant "LogicHuddle" wordmark stays.

## Behaviour

- Current page in the nav is indicated the way `Menu.dc.html` indicates Problems: foreground colour and an orange underline.
- Desktop Problems menu opens on hover, click, and keyboard focus, and closes on Escape and on click outside.
- Theme toggle keeps `localStorage` key `lh-theme` and the inline script already in `Base.astro`.
- Skip link points at `#main`.
- Internal links are real `<a href>`. Buttons that navigate are links.

## Engineering

Same shape as Siddharth.dev, on this repo's stack:

- Content in `src/data/*.ts`. Components receive data. They do not hard-code the 11 problems or the 20 services.
- One Astro component per homepage section and per shared chrome piece.
- Vitest for data invariants: 11 unique slugs, menu order, every offer has a fit line, every service sits in a layer, FAQ entries all have answers.
- `npm run build` must succeed. `npm test` must succeed.

## Deploy

Publishing is already described by `.github/workflows/deploy.yml`. The human steps live in `docs/deploy.md`. A push to `main` builds `dist/` and uploads it to the Cloudflare Pages project `logichuddle-website`. Pull requests build only. Pushes to `v1` do not publish.

## Calls made here

- Menu order wins over the homepage card numbers.
- Unanswered FAQ items are left out.
- The form is a mailto, because the site is static and no form endpoint was provided.
- Call is omitted because no phone number was designed.
- LinkedIn is omitted until a URL is set.
- The map links search for Bengaluru because the street address is still a placeholder.
- Dark theme stays, even though the artboards are drawn in light only.
