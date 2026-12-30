import { CATALOG_ITEMS } from './catalog';
import { ROUTE_ALIASES, canonicalRoutePath } from '../lib/route-match';

const site = 'https://trungtien-org.github.io/nibble-ui';
const sections: Record<string, string> = {
  '/': 'Multi-era pixel library for React', '/docs': 'Getting started',
  '/docs/components': 'UI components', '/docs/blocks': 'Pixel blocks',
  '/docs/icons': 'Pixel icons', '/skills': 'AI skills and MCP', '/templates': 'App templates',
  '/world': 'Pixel world', '/img': 'Animated Pixel Gallery', '/themes': 'Theme studio', '/releases': 'Releases',
};
const details = new Map(CATALOG_ITEMS.map(item => [`/docs/components/${item.name}`, item]));
export const publicPaths = [...Object.keys(sections), ...Object.keys(ROUTE_ALIASES), ...details.keys()];

export function pageMetadata(path: string, locale: 'en' | 'vi' = 'en') {
  const key = canonicalRoutePath(path);
  const item = details.get(key);
  const label = item?.title ?? sections[key];
  return {
    title: `${label ?? '404'} · Nibble UI`,
    description: item?.summary[locale] ?? `${label ?? 'Page not found'} — Nibble UI, React 19 and Tailwind CSS v4 across five pixel themes.`,
    canonical: label ? site + key : '',
  };
}
