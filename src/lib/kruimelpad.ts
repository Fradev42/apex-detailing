import { site } from '../config';

/** BreadcrumbList voor Google: [['Werkgebied', '/werkgebied/'], ['Izegem', '/werkgebied/izegem/']]. */
export const kruimelpad = (stappen: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...stappen].map(([naam, pad], i) => ({
    '@type': 'ListItem', position: i + 1, name: naam, item: new URL(pad, site.url).href,
  })),
});
