import { describe, expect, it } from 'vitest';
import { site } from './site';
import { problems, problemBySlug } from './problems';
import { layers } from './services';
import { offers } from './offers';
import { brainFaq, howFaq } from './pages';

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
  it('keeps the placeholder address and no LinkedIn', () => {
    expect(site.address).toBe('Address line, Bengaluru 5600XX');
    expect(site.linkedin).toBe('');
  });
});
