import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Astro writes sitemap-index.xml; also publish /sitemap.xml for robots + Search Console. */
function sitemapAlias() {
  return {
    name: 'sitemap-alias',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        const src = join(out, 'sitemap-0.xml');
        if (existsSync(src)) copyFileSync(src, join(out, 'sitemap.xml'));
      },
    },
  };
}

export default defineConfig({
  site: 'https://logichuddle.com',
  integrations: [
    // no lastmod: stamping every page with the build date would be untrue, and search engines then ignore it
    sitemap(),
    sitemapAlias(),
  ],
  // not the usual _astro: Cloudflare and some browsers saved "not found" for files at that address for a year
  build: { inlineStylesheets: 'auto', assets: 'files' },
});
