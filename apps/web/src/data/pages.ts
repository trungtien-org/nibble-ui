import { CATALOG_ITEMS } from './catalog';

const site = 'https://trungtien-org.github.io/nibble-ui';
const sections: Record<string, string> = {
  '/': 'Multi-era pixel library for React', '/docs': 'Getting started',
  '/docs/components': 'UI components', '/docs/blocks': 'Pixel blocks',
  '/docs/icons': 'Pixel icons', '/skills': 'AI skills and MCP', '/templates': 'App templates',
  '/world': 'Pixel world', '/themes': 'Theme studio', '/releases': 'Releases',
};
const aliases: Record<string, string> = { '/changelog': '/releases', '/docs/skills': '/skills' };
const details = new Map(CATALOG_ITEMS.map(item => [`/docs/components/${item.name}`, item]));
export const publicPaths = [...Object.keys(sections), ...Object.keys(aliases), ...details.keys()];

export function pageMetadata(path: string, locale: 'en' | 'vi' = 'en') {
  const key = aliases[path] ?? path;
  const item = details.get(key);
  const label = item?.title ?? sections[key];
  return {
    title: `${label ?? '404'} · Nibble UI`,
    description: item?.summary[locale] ?? `${label ?? 'Page not found'} — Nibble UI, React 19 and Tailwind CSS v4 across five pixel themes.`,
    canonical: label ? site + key : '',
  };
}
