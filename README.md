# LogicHuddle website

The marketing site for LogicHuddle, an AI and design studio in Bengaluru. Built with [Astro](https://astro.build) as a static site.

## Develop

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

Content (capabilities, teams, services, process, sectors) lives in `src/data/site.ts`. Styles are in `src/styles/global.css`, with light and dark themes set by `data-theme` on `<html>`.

## Deploy

GitHub Actions builds the site (`.github/workflows/deploy.yml`). On every push to `main`, it uploads only the built `dist/` folder to Cloudflare Pages with Wrangler (direct upload). Cloudflare's own Git integration is not used.

Set these in the repository settings:

- Secret `CLOUDFLARE_API_TOKEN`: an API token with the **Cloudflare Pages: Edit** permission.
- Secret `CLOUDFLARE_ACCOUNT_ID`: your Cloudflare account ID.
- Variable `CLOUDFLARE_PROJECT_NAME` (optional): the Pages project name. Defaults to `logichuddle-website`.

Create the Pages project once before the first deploy (Cloudflare dashboard > Workers & Pages > Create > Pages > Direct upload), or run `npx wrangler pages project create logichuddle-website --production-branch=main`.
