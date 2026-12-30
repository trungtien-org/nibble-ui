// Run against a static server (no SPA fallback) after building with VITE_BASE_PATH=/nibble-ui/.
import assert from 'node:assert/strict';
const base = process.argv[2] ?? 'http://127.0.0.1:4772/nibble-ui/';
const registry = await (await fetch(base + 'r/registry.json')).json();
const routes = new Map(Object.entries({
  '': 'home', docs: 'docs', 'docs/components': 'components', 'docs/blocks': 'blocks', 'docs/icons': 'icons',
  skills: 'skills', 'docs/skills': 'skills', templates: 'templates', world: 'world', themes: 'themes',
  releases: 'releases', changelog: 'releases',
}));
const foundation = ['nibble-styles', 'nibble-provider', 'pixel-icons'];
for (const { name } of registry.items) if (!foundation.includes(name)) routes.set(`docs/components/${name}`, 'detail');
const aliases = { changelog: 'releases', 'docs/skills': 'skills' };
const sitemap = await (await fetch(base + 'sitemap.xml')).text();
const browser = process.env.PLAYWRIGHT_PATH && await (await import(process.env.PLAYWRIGHT_PATH)).chromium.launch({
  args: ['--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND'],
});
try {
  const page = await browser?.newPage({ reducedMotion: 'reduce' });
  page?.setDefaultTimeout(15000);
  const errors = [];
  page?.on('pageerror', e => errors.push(String(e)));
  for (const [path, kind] of routes) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    const canonical = `https://trungtien-org.github.io/nibble-ui/${aliases[path] ?? path}`;
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), path);
    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`), path);
    if (page) {
      assert.equal((await page.goto(base + path, { waitUntil: 'domcontentloaded' })).status(), 200);
      const heading = page.locator(`[data-page="${kind}"] h1`).first();
      const label = await heading.innerText({ timeout: 15000 });
      assert.ok(label.trim(), path);
      if (kind === 'detail') {
        assert.equal(await heading.textContent(), await page.evaluate(() => document.title.split(' · Nibble UI')[0]), path);
        await page.locator('main section[aria-label] [role=tab]').first().waitFor();
        assert.ok((await page.locator('main .nb-code-panel').first().textContent()).includes(`${path.split('/').pop()}.json`), path);
      }
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonical, path);
      assert.deepEqual(errors, [], path + ': ' + errors.join('; '));
    }
    console.log(response.status, path, kind);
  }
  for (const path of ['not-a-page', 'docs/components/not-a-component']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  console.log(`${routes.size} public paths OK; 2 unknown paths 404; browser=${!!page}`);
} finally { await browser?.close(); }
