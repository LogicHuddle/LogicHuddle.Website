/** Structured data: tells search engines who we are and what each page offers. Only facts that are on the site. */
import { sameAs, site } from './site';
import { solutionUrl, type Solution } from './solutions';

const abs = (path: string) => new URL(path, site.url).href;
const studioId = `${site.url}/#studio`;

export const studio = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': studioId,
  name: site.name,
  alternateName: site.displayName,
  description:
    'An AI studio in Bengaluru that fixes everyday business problems, starting with one in two weeks.',
  url: `${site.url}/`,
  logo: abs(site.logoPath),
  image: abs(site.ogImagePath),
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.streetAddress,
    addressLocality: site.addressLocality,
    addressRegion: 'Karnataka',
    postalCode: site.postalCode,
    addressCountry: site.addressCountry,
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '10:00',
    closes: '19:00',
  },
  areaServed: 'IN',
  sameAs,
};

export const website = {
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  name: site.name,
  alternateName: site.displayName,
  url: `${site.url}/`,
  publisher: { '@id': studioId },
};

/** The path to a page, as Google can show it above the title. */
export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: abs(path),
  })),
});

export const service = (s: Solution, serviceType: string) => ({
  '@type': 'Service',
  '@id': `${abs(solutionUrl(s.slug))}#service`,
  name: s.name,
  serviceType,
  description: s.text,
  url: abs(solutionUrl(s.slug)),
  areaServed: 'IN',
  provider: studio,
});

export const tailorApp = {
  '@type': 'SoftwareApplication',
  name: 'Tailor',
  description: 'Give it a name, a link or an idea. It designs and builds an animated one-page website.',
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any system that runs Claude Code',
  url: abs('/products/tailor/'),
  sameAs: 'https://madewithtailor.com/',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  publisher: studio,
};

export const graph = (...things: object[]) => ({ '@context': 'https://schema.org', '@graph': things });
