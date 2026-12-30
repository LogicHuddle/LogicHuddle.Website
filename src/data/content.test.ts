import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { asksFirst } from './europe';
import { menu } from './menu';
import { products } from './products';
import { sameAs, site, social } from './site';
import { solutionBySlug, solutions, solutionUrl } from './solutions';

const root = resolve(import.meta.dirname, '../..');
const read = (path: string) => readFileSync(resolve(root, path), 'utf8');
const pageExists = (url: string) => {
  const path = `src/pages${url.replace(/\/$/, '')}`;
  return existsSync(resolve(root, `${path}.astro`)) || existsSync(resolve(root, `${path}/index.astro`));
};

describe('solutions', () => {
  it('has the five problems, each with its own fix, in order', () => {
    expect(solutions.map((s) => s.name)).toEqual([
      'Company Brain',
      'Document Operations',
      'Agentic Workflows',
      'Software Factory',
      'AI Enablement',
    ]);
    expect(new Set(solutions.map((s) => s.slug)).size).toBe(5);
  });

  it('gives every problem a page that uses its own data', () => {
    for (const s of solutions) {
      expect(pageExists(solutionUrl(s.slug)), s.slug).toBe(true);
      expect(read(`src/pages/problems/${s.slug}.astro`)).toContain(`solutionBySlug('${s.slug}')`);
    }
  });

  it('keeps the addresses that were already live', () => {
    const slugs = solutions.map((s) => s.slug);
    for (const live of ['company-brain', 'operations', 'old-software', 'your-people'])
      expect(slugs).toContain(live);
  });

  it('fails loudly for a problem that does not exist', () => {
    expect(solutionBySlug('company-brain').quote).toBe("Who still hasn't paid us?");
    expect(() => solutionBySlug('nope')).toThrow();
  });
});

describe('menu and products', () => {
  it('links only to pages that exist', () => {
    for (const { href } of [...menu, ...products]) expect(pageExists(href), href).toBe(true);
  });

  it("names Tailor's own website", () => {
    expect(products[0].name).toBe('Tailor');
    expect(products[0].site).toBe('https://madewithtailor.com/');
  });
});

describe('pages', () => {
  it('sends the old Services page to the problems page', () => {
    expect(read('public/_redirects')).toMatch(/^\/services\/ \/problems\/ 301$/m);
  });

  it('never asks browsers to keep files for long, because "not found" answers would be kept too', () => {
    expect(read('public/_headers')).not.toMatch(/^\s+Cache-Control:/im);
  });

  it('has one H1 in the home hero', () => {
    expect(read('src/components/home/BuildingHero.astro').match(/<h1\b/g)).toHaveLength(1);
  });

  it('gives every page its own search title and description, short enough to show in full', () => {
    const files = readdirSync(resolve(root, 'src/pages'), { recursive: true, encoding: 'utf8' }).filter((f) =>
      f.endsWith('.astro'),
    );
    const seen = new Set<string>();
    for (const file of files) {
      const page = read(`src/pages/${file}`);
      const title = page.match(/title="([^"]+)"/)![1];
      const description = page.match(/description="([^"]+)"/)![1];
      expect(title.length, file).toBeLessThanOrEqual(60);
      expect(description.length, file).toBeLessThanOrEqual(160);
      expect(seen.has(title) || seen.has(description), file).toBe(false);
      seen.add(title).add(description);
    }
  });

  it('links between pages with the trailing slash the host serves', () => {
    const files = readdirSync(resolve(root, 'src'), { recursive: true, encoding: 'utf8' }).filter((f) =>
      f.endsWith('.astro'),
    );
    for (const file of files) {
      const links = [...read(`src/${file}`).matchAll(/href="(\/[^"?#.]*)["?#]/g)].map((m) => m[1]);
      for (const link of links) expect(link.endsWith('/'), `${link} in ${file}`).toBe(true);
    }
  });
});

describe('site', () => {
  it('keeps the Bengaluru address and social profiles', () => {
    expect(site.locationLabel).toBe('LogicHuddle - Bengaluru');
    expect(site.address).toBe('JP Nagar 8th Phase, Bengaluru - 560076');
    expect(site.linkedin).toBe('https://www.linkedin.com/company/logichuddle/');
    expect(site.x).toBe('https://x.com/logichuddle');
    expect(site.medium).toBe('https://medium.com/logichuddle');
    expect(site.facebook).toBe('https://www.facebook.com/logichuddle');
    expect(social.map((s) => s.label)).toEqual(['LinkedIn', 'X', 'Medium', 'Facebook']);
    expect(sameAs).toEqual([site.linkedin, site.x, site.medium, site.facebook]);
  });
});

describe('analytics', () => {
  it('has either no Google Analytics ID or a real-looking one', () => {
    expect(site.analyticsId).toMatch(/^(G-[A-Z0-9]{6,})?$/);
  });

  it('asks first in Europe, and when the country is unknown', () => {
    for (const c of ['DE', 'GB', 'CH', 'NO', undefined, 'XX', 'T1'])
      expect(asksFirst(c), String(c)).toBe(true);
    for (const c of ['IN', 'US', 'AE']) expect(asksFirst(c), c).toBe(false);
  });

  it('never sends what people type or pick in the contact form', () => {
    const calls = [...read('src/scripts/contact.ts').matchAll(/count\(([^;]*)\);/g)].map((m) => m[1]);
    expect(calls).toEqual([
      "'contact_form_step', { step: `Question ${at + 1}` }",
      "ok ? 'generate_lead' : 'contact_form_failed'",
    ]);
  });
});
