import * as React from 'react';
import { ChevronDownIcon } from 'nibble-ui';
import { BASE_COMPONENTS, SIGNATURE_BLOCKS } from '../data/catalog';
import { useI18n } from '../i18n';
import { Link, canonicalRoutePath, useRouter } from '../lib/router';

export function DocsLayout({ children }: { children: React.ReactNode }) {
  const { t, locale } = useI18n();
  const { pathname } = useRouter();
  const activePath = canonicalRoutePath(pathname);
  const [open, setOpen] = React.useState(false);
  const vi = locale === 'vi';
  const sections = [
    { title: t.sidebar.gettingStarted, to: '/docs', links: [
      ['/docs', t.sidebar.overview], ['/templates', vi ? 'Mẫu ứng dụng' : 'Templates'],
      ['/docs/icons', t.sidebar.pixelIcons], ['/skills', 'AI Skills & MCP'],
      ['/world', t.sidebar.pixelWorld], ['/themes', t.sidebar.themeStudio],
      ['/releases', vi ? 'Phiên bản' : 'Releases'],
    ] },
    { title: t.catalog.componentsTitle, to: '/docs/components', links: BASE_COMPONENTS.map(i => [`/docs/components/${i.name}`, i.title]) },
    { title: t.catalog.blocksTitle, to: '/docs/blocks', links: SIGNATURE_BLOCKS.map(i => [`/docs/components/${i.name}`, i.title]) },
  ];
  const menu = vi ? 'Mục lục' : 'Contents';
  return (
    <div className="docs-layout mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:gap-9 lg:py-8">
      <aside className="lg:w-60 lg:shrink-0">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="docs-nav"
          className="flex w-full items-center justify-between border-b border-current/25 py-2 text-sm font-bold lg:hidden">
          {menu} <ChevronDownIcon size={14} />
        </button>
        <nav id="docs-nav" aria-label={menu} className={`${open ? 'block' : 'hidden'} space-y-6 py-2 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-3`}>
          {sections.map(section => (
            <div key={section.to}>
              <Link className="nb-font-display mb-2 block px-2 font-bold" to={section.to} onClick={() => setOpen(false)}>{section.title}</Link>
              {section.links.map(([to, title]) => (
                <Link key={to} to={to!} aria-current={activePath === to ? 'page' : undefined} onClick={() => setOpen(false)}
                  className="block px-2 py-1.5 text-sm no-underline [overflow-wrap:anywhere] hover:underline aria-[current=page]:bg-[var(--nb-accent)] aria-[current=page]:text-[var(--nb-accent-fg)]">
                  {title}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
