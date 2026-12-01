# LogicHuddle website

The marketing site for LogicHuddle, an AI and design studio in Bengaluru. Built with [Astro](https://astro.build) as a static site.

## Develop

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

Content lives in `src/data/`. Shared styles are in `src/styles/global.css` (page and home styles are in `home.css` and `page.css`), with light and dark themes set by `data-theme` on `<html>`.

## Deploy

See [docs/deploy.md](docs/deploy.md) for the one-time Cloudflare Pages setup and how deploys work. GitHub Actions (`.github/workflows/deploy.yml`) builds the site and publishes it when a commit lands on `main`.
