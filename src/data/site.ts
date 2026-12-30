export const site = {
  name: 'LogicHuddle',
  displayName: 'Logic Huddle',
  locationLabel: 'LogicHuddle - Bengaluru',
  email: 'hello@logichuddle.com',
  mailto: 'mailto:hello@logichuddle.com',
  address: 'JP Nagar 8th Phase, Bengaluru - 560076',
  streetAddress: 'JP Nagar 8th Phase',
  addressLocality: 'Bengaluru',
  postalCode: '560076',
  addressCountry: 'IN',
  hours: 'Mon to Fri, 10 to 7',
  url: 'https://logichuddle.com',
  /** Google Analytics measurement ID, like G-ABC1234567. Nothing is counted while it is empty. */
  analyticsId: 'G-SB4YT84T43',
  linkedin: 'https://www.linkedin.com/company/logichuddle/',
  x: 'https://x.com/logichuddle',
  medium: 'https://medium.com/logichuddle',
  facebook: 'https://www.facebook.com/logichuddle',
  logoPath: '/brand/logichuddle-mark-light-256.png',
  ogImagePath: '/og.jpg',
  mapsSearch: 'https://www.google.com/maps/search/?api=1&query=JP+Nagar+8th+Phase+Bengaluru+560076',
  mapsDirections: 'https://www.google.com/maps/dir/?api=1&destination=JP+Nagar+8th+Phase,+Bengaluru+560076',
  reviewsSearch: 'https://www.google.com/search?q=LogicHuddle+Bengaluru+reviews',
};

/** Company profiles for footer links and JSON-LD sameAs. */
export const social = [
  { label: 'LinkedIn', href: site.linkedin },
  { label: 'X', href: site.x },
  { label: 'Medium', href: site.medium },
  { label: 'Facebook', href: site.facebook },
] as const;

/** Company profiles Google should associate with the brand. */
export const sameAs = [site.linkedin, site.x, site.medium, site.facebook].filter(Boolean);
