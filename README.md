# LogicHuddle website

The marketing site for LogicHuddle, an AI studio in Bengaluru. Built with [Astro](https://astro.build) as a static site.

## Develop

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Where things are

- `src/data/` holds the words used in more than one place: the five problems (`solutions.ts`), products, the menu and the contact details. Add a product to `products.ts` and it appears in the menu, the footer and on the Products page.
- `src/layouts/Page.astro` is the frame of every page: menu, closing block and footer.
- `src/components/home/` holds the home page sections. The building in the hero is drawn by `src/scripts/building.js`.
- `src/scripts/motion.js` runs the one animation loop that every page shares.
- `src/styles/site.css` styles every page, and `building.css` the home hero.
- `worker/` runs on Cloudflare: it serves the pages and sends the Contact form. It needs a key: see `docs/deploy.md`. The answers people tap are in `src/data/enquiry.ts`.
- `public/_redirects` sends old addresses to their new pages (Cloudflare).

## Deploy

See [docs/deploy.md](docs/deploy.md) for the one-time Cloudflare Pages setup and how deploys work. GitHub Actions (`.github/workflows/deploy.yml`) builds the site and publishes it when a commit lands on `main`.
