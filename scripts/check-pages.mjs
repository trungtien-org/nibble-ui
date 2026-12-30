// Run against a static server (no SPA fallback) after building with VITE_BASE_PATH=/nibble-ui/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_ORIGIN = 'https://trungtien-org.github.io/nibble-ui';
const base = process.argv[2] ?? 'http://127.0.0.1:4772/nibble-ui/';
const hubCatalogPath = process.env.HUB_CATALOG_PATH;

const registry = await (await fetch(base + 'r/registry.json')).json();
const aliases = {
  changelog: 'releases',
  'docs/skills': 'skills',
  'docs/components/nibble-provider': 'docs',
  'docs/components/pixel-icons': 'docs/icons',
};

const routes = new Map(Object.entries({
  '': 'home',
  docs: 'docs',
  'docs/components': 'components',
  'docs/blocks': 'blocks',
  'docs/icons': 'icons',
  skills: 'skills',
  'docs/skills': 'skills',
  templates: 'templates',
  world: 'world',
  img: 'img',
  themes: 'themes',
  releases: 'releases',
  changelog: 'releases',
}));

// Derive user-facing docs URLs from every registry item (matching Hub / consumer link rules).
for (const item of registry.items) {
  if (item.type === 'registry:style') {
    assert.ok(routes.has('docs'), `missing style docs route for ${item.name}`);
  } else if (item.name === 'nibble-provider') {
    routes.set('docs/components/nibble-provider', 'docs');
  } else if (item.name === 'pixel-icons') {
    routes.set('docs/components/pixel-icons', 'icons');
  } else {
    routes.set(`docs/components/${item.name}`, 'detail');
  }
}

// Verify every concrete published page link in README.md and llms.txt is covered by the route set.
const urlPattern = /https:\/\/trungtien-org\.github\.io\/nibble-ui[^\s)"'`>]+/g;
const assetUrls = new Set();
for (const rel of ['README.md', 'apps/web/public/llms.txt']) {
  const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const url of new Set(text.match(urlPattern) ?? [])) {
    if (/[<>{}]/.test(url)) continue;
    const relPath = url.slice(SITE_ORIGIN.length).replace(/^\/+/, '').replace(/\/+$/, '');
    if (relPath.startsWith('r/') || relPath === 'llms.txt') {
      assetUrls.add(relPath);
    } else {
      assert.ok(routes.has(relPath), `published link ${url} in ${rel} missing from verified routes`);
    }
  }
}

// Optionally verify every Nibble URL from a read-only Hub catalog.json snapshot.
let hubChecked = 0;
if (hubCatalogPath) {
  const catalog = JSON.parse(fs.readFileSync(hubCatalogPath, 'utf8'));
  const nibbleItems = (catalog.items ?? []).filter((item) => item.lib === 'nibble-ui');
  assert.equal(nibbleItems.length, 125, `expected 125 nibble-ui items in ${hubCatalogPath}`);
  for (const item of nibbleItems) {
    assert.ok(item.docsUrl.startsWith(SITE_ORIGIN), `unexpected Hub docsUrl ${item.docsUrl}`);
    const relPath = item.docsUrl.slice(SITE_ORIGIN.length).replace(/^\/+/, '').replace(/\/+$/, '');
    assert.ok(routes.has(relPath), `Hub catalog docsUrl ${item.docsUrl} not in verified routes`);
    const res = await fetch(base + relPath);
    assert.equal(res.status, 200, `Hub docsUrl HTTP ${res.status}: ${item.docsUrl}`);
    const jsonRel = item.jsonUrl.slice(SITE_ORIGIN.length).replace(/^\/+/, '');
    const jsonRes = await fetch(base + jsonRel);
    assert.equal(jsonRes.status, 200, `Hub jsonUrl HTTP ${jsonRes.status}: ${item.jsonUrl}`);
    hubChecked += 1;
  }
  const lib = (catalog.libraries ?? []).find((entry) => entry.slug === 'nibble-ui');
  assert.ok(lib, 'missing nibble-ui library entry in Hub catalog');
  for (const extraUrl of [lib.liveUrl, lib.registryUrl, lib.llmsUrl, ...(lib.themes ?? []).map((t) => t.deepLinkUrl)]) {
    const relPath = extraUrl.slice(SITE_ORIGIN.length).replace(/^\/+/, '');
    const res = await fetch(base + relPath);
    assert.equal(res.status, 200, `Hub extra URL HTTP ${res.status}: ${extraUrl}`);
  }
}

for (const assetPath of assetUrls) {
  const res = await fetch(base + assetPath);
  assert.equal(res.status, 200, `asset ${assetPath}`);
}

const sitemap = await (await fetch(base + 'sitemap.xml')).text();
for (const aliasPath of Object.keys(aliases)) {
  assert.ok(
    !sitemap.includes(`<loc>${SITE_ORIGIN}/${aliasPath}</loc>`),
    `sitemap must not list non-canonical alias ${aliasPath}`,
  );
}

const browser = process.env.PLAYWRIGHT_PATH && await (await import(process.env.PLAYWRIGHT_PATH)).chromium.launch({
  args: ['--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND'],
});

try {
  const page = await browser?.newPage({ reducedMotion: 'reduce' });
  page?.setDefaultTimeout(15000);
  const errors = [];
  page?.on('pageerror', (e) => errors.push(String(e)));

  for (const [routePath, kind] of routes) {
    if (routePath) {
      const noSlash = await fetch(base + routePath, { redirect: 'manual' });
      assert.ok(
        noSlash.status === 301 || noSlash.status === 200,
        `expected 301 or 200 for ${routePath}, got ${noSlash.status}`,
      );
      if (noSlash.status === 301) {
        const location = noSlash.headers.get('location') ?? '';
        assert.ok(location.endsWith(`/${routePath}/`), `unexpected redirect for ${routePath}: ${location}`);
      }
      const withSlash = await fetch(base + routePath + '/', { redirect: 'manual' });
      assert.equal(withSlash.status, 200, `expected direct 200 for ${routePath}/`);
    }

    const response = await fetch(base + routePath);
    assert.equal(response.status, 200, routePath);
    const html = await response.text();
    const canonicalTarget = aliases[routePath] ?? routePath;
    const canonical = `${SITE_ORIGIN}/${canonicalTarget}`;
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `static canonical mismatch for ${routePath}`);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`), `static og:url mismatch for ${routePath}`);
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), `canonical missing from sitemap for ${routePath}`);

    if (page) {
      const nav = await page.goto(base + routePath, { waitUntil: 'domcontentloaded' });
      assert.equal(nav.status(), 200, routePath);
      const heading = page.locator(`[data-page="${kind}"] h1`).first();
      const label = await heading.innerText({ timeout: 15000 });
      assert.ok(label.trim(), routePath);
      if (kind === 'detail') {
        assert.equal(await heading.textContent(), await page.evaluate(() => document.title.split(' · Nibble UI')[0]), routePath);
        await page.locator('main section[aria-label] [role=tab]').first().waitFor();
        assert.ok((await page.locator('main .nb-code-panel').first().textContent()).includes(`${routePath.split('/').pop()}.json`), routePath);
      }
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonical, routePath);
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), canonical, routePath);
      assert.deepEqual(errors, [], routePath + ': ' + errors.join('; '));
    }
    console.log(response.status, routePath || '/', kind);
  }

  // Deep interactive checks for the two Hub integration aliases (query, content, scroll, canonical, reload, back, client nav).
  if (page) {
    // 1. Deep link -> /docs/components/nibble-provider?from=hub (starts from /docs/components/ to test Back)
    assert.equal((await page.goto(base + 'docs/components/', { waitUntil: 'domcontentloaded' })).status(), 200);
    await page.locator('[data-page="components"] h1').first().waitFor();

    const providerResp = await page.goto(base + 'docs/components/nibble-provider?from=hub', {
      waitUntil: 'domcontentloaded',
    });
    assert.equal(providerResp.status(), 200);
    await page.locator('[data-page="docs"] #nibble-provider h2').waitFor();
    await page.waitForTimeout(120);
    const providerState = await page.evaluate(() => {
      const section = document.getElementById('nibble-provider');
      const rect = section?.getBoundingClientRect();
      return {
        pathname: window.location.pathname,
        search: window.location.search,
        pageAttr: document.querySelector('[data-page]')?.getAttribute('data-page'),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content'),
        heading: section?.querySelector('h2')?.textContent?.trim() ?? '',
        hasSnippet: section?.textContent?.includes('<NibbleProvider') ?? false,
        inViewport: !!rect && rect.top >= 0 && rect.top < window.innerHeight,
        activeSidebar: document.querySelector('#docs-nav a[aria-current="page"]')?.getAttribute('href') ?? '',
      };
    });
    assert.equal(providerState.search, '?from=hub');
    assert.equal(providerState.pageAttr, 'docs');
    assert.equal(providerState.canonical, `${SITE_ORIGIN}/docs`);
    assert.equal(providerState.ogUrl, `${SITE_ORIGIN}/docs`);
    assert.ok(providerState.heading.includes('NibbleProvider'), `unexpected provider heading: ${providerState.heading}`);
    assert.equal(providerState.hasSnippet, true, 'missing NibbleProvider code snippet');
    assert.equal(providerState.inViewport, true, 'NibbleProvider section should be scrolled into viewport');
    assert.equal(providerState.activeSidebar, '/nibble-ui/docs');

    // Reload keeps query, canonical, and NibbleProvider content
    const providerReload = await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(providerReload.status(), 200);
    await page.locator('[data-page="docs"] #nibble-provider h2').waitFor();
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => window.location.search), '?from=hub');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs`);

    // Client-side navigation away to /docs/icons, then Back to alias preserves alias + query + content
    await page.locator('#docs-nav a[href="/nibble-ui/docs/icons"]').click();
    await page.locator('[data-page="icons"] h1').waitFor();
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs/icons`);
    await page.goBack();
    await page.locator('[data-page="docs"] #nibble-provider h2').waitFor();
    assert.equal(await page.evaluate(() => window.location.search), '?from=hub');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs`);

    // Back one more step returns cleanly to /docs/components/ (no redirect trap)
    await page.goBack();
    await page.locator('[data-page="components"] h1').waitFor();
    assert.ok((await page.evaluate(() => window.location.pathname)).endsWith('/nibble-ui/docs/components/'));

    // 2. Deep link -> /docs/components/pixel-icons?from=hub
    const iconsResp = await page.goto(base + 'docs/components/pixel-icons?from=hub', {
      waitUntil: 'domcontentloaded',
    });
    assert.equal(iconsResp.status(), 200);
    await page.locator('[data-page="icons"] h1').waitFor();
    const iconsState = await page.evaluate(() => ({
      pathname: window.location.pathname,
      search: window.location.search,
      pageAttr: document.querySelector('[data-page]')?.getAttribute('data-page'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content'),
      heading: document.querySelector('[data-page="icons"] h1')?.textContent?.trim() ?? '',
      iconSvgCount: document.querySelectorAll('[data-page="icons"] button svg').length,
      activeSidebar: document.querySelector('#docs-nav a[aria-current="page"]')?.getAttribute('href') ?? '',
    }));
    assert.equal(iconsState.search, '?from=hub');
    assert.equal(iconsState.pageAttr, 'icons');
    assert.equal(iconsState.canonical, `${SITE_ORIGIN}/docs/icons`);
    assert.equal(iconsState.ogUrl, `${SITE_ORIGIN}/docs/icons`);
    assert.ok(iconsState.heading.length > 0);
    assert.ok(iconsState.iconSvgCount >= 113, `expected >= 113 icon SVGs, got ${iconsState.iconSvgCount}`);
    assert.equal(iconsState.activeSidebar, '/nibble-ui/docs/icons');

    // Reload keeps query, canonical, and icons content
    const iconsReload = await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(iconsReload.status(), 200);
    await page.locator('[data-page="icons"] h1').waitFor();
    assert.equal(await page.evaluate(() => window.location.search), '?from=hub');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs/icons`);

    // Client-side navigation away to /docs, then Back to alias preserves alias + query + content
    await page.locator('#docs-nav a[href="/nibble-ui/docs"]').first().click();
    await page.locator('[data-page="docs"] h1').waitFor();
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs`);
    await page.goBack();
    await page.locator('[data-page="icons"] h1').waitFor();
    assert.equal(await page.evaluate(() => window.location.search), '?from=hub');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `${SITE_ORIGIN}/docs/icons`);

    // Back returns cleanly to /docs/components/
    await page.goBack();
    await page.locator('[data-page="components"] h1').waitFor();
    assert.ok((await page.evaluate(() => window.location.pathname)).endsWith('/nibble-ui/docs/components/'));

    // Unknown paths must return HTTP 404 in browser as well (never fall back to home)
    for (const badPath of ['not-a-page', 'docs/components/not-a-component']) {
      const badResp = await page.goto(base + badPath, { waitUntil: 'domcontentloaded' });
      assert.equal(badResp.status(), 404, `browser expected 404 for ${badPath}`);
    }
    assert.deepEqual(errors, [], `unexpected page errors: ${errors.join('; ')}`);
    console.log('alias checks OK: nibble-provider + pixel-icons (deep link, query, canonical, scroll, reload, client nav, back)');
  }

  const unknownPaths = [
    'not-a-page',
    'not-a-page/',
    'docs/components/not-a-component',
    'docs/components/not-a-component/',
    'docs/components/nibble-provider-unknown',
  ];
  for (const badPath of unknownPaths) {
    assert.equal((await fetch(base + badPath)).status, 404, badPath);
  }
  console.log(
    `${routes.size} public paths OK; ${assetUrls.size} published assets OK; hubCatalog=${hubChecked}; ${unknownPaths.length} unknown paths 404; browser=${!!page}`,
  );
} finally {
  await browser?.close();
}
