/** Places where the law, and Google, want us to ask before counting a visit: the EU, Iceland, Liechtenstein, Norway, the UK and Switzerland. */
const places = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(
    ' ',
  ),
);

/** Ask first there, and also when we can't tell where someone is. */
export const asksFirst = (country?: string) =>
  !country || !/^[A-Z]{2}$/.test(country) || country === 'XX' || places.has(country);
