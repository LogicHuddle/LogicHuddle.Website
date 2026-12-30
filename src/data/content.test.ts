import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { site, sameAs, social } from './site';
import { problems, problemBySlug } from './problems';
import { layers } from './services';
import { offers } from './offers';
import { brainFaq, howFaq } from './pages';
import { agentDone } from './home';

describe('problems', () => {
  it('has 11 unique slugs in menu order', () => {
    expect(problems).toHaveLength(11);
    expect(new Set(problems.map((p) => p.slug)).size).toBe(11);
    expect(problems[1].slug).toBe('company-brain');
  });

  it('links the four rich problems to a page and the rest to contact', () => {
    const pages = new Set(['old-software', 'company-brain', 'operations', 'your-people']);
    for (const p of problems) {
      if (pages.has(p.slug)) expect(p.href).toBe(`/problems/${p.slug}`);
      else expect(p.href).toBe(`/contact?problem=${encodeURIComponent(p.title)}`);
    }
  });

  it('finds a problem by slug', () => {
    expect(problemBySlug('company-brain')?.title).toBe('Leadership waits days for answers.');
    expect(problemBySlug('nope')).toBeUndefined();
  });
});

describe('services', () => {
  it('has four layers with 4, 12, 2, 2 services', () => {
    expect(layers.map((l) => l.code)).toEqual(['L1', 'L2', 'L3', 'L4']);
    expect(layers.map((l) => l.items.length)).toEqual([4, 12, 2, 2]);
  });
});

describe('offers', () => {
  it('has five offers, each with a fit line', () => {
    expect(offers).toHaveLength(5);
    for (const o of offers) expect(o.fit.length).toBeGreaterThan(0);
  });
});

describe('faqs', () => {
  it('ships only answered questions', () => {
    expect(brainFaq).toHaveLength(1);
    expect(brainFaq[0].a).toContain('Week two');
    expect(howFaq).toHaveLength(1);
    expect(howFaq[0].q).toBe('What do the first two weeks cost?');
    for (const f of [...brainFaq, ...howFaq]) expect(f.a.length).toBeGreaterThan(0);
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

  it('keeps a single H1; desktop and phone titles are visual only', () => {
    const hero = readFileSync(
      resolve(import.meta.dirname, '../components/home/Hero.astro'),
      'utf8',
    );
    expect(hero.match(/<h1\b/g)).toHaveLength(1);
    expect(hero).toContain('id="hero-title"');
    expect(hero).toContain('class="hc__title" aria-hidden="true"');
    expect(hero).toContain('class="hm__title" aria-hidden="true"');
  });
});
