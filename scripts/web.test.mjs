import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { rank } from '../apps/web/src/lib/rank.ts';
import { battle, startBattle } from '../apps/web/src/lib/battle.ts';
import {
  ROUTE_ALIASES,
  canonicalRoutePath,
  matchRoute,
  parseTarget,
  stripBaseFromPath,
  withBasePath,
} from '../apps/web/src/lib/route-match.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_ORIGIN = 'https://trungtien-org.github.io/nibble-ui';

test('search prioritizes exact names, near names, aliases, groups and descriptions', () => {
  const score = (name, group = '', desc = '') => rank('button', name, name, group, desc);
  assert.deepEqual([score('Button'), score('action-button'), score('other', 'buttons'), score('other', '', 'button'), score('missing')], [0, 1, 3, 4, Infinity]);
  assert.equal(rank('nut bam', 'Button', 'button', 'ui', ''), 2);
  assert.equal(rank('QuestTracker', 'Pixel Quest Log', 'pixel-quest-log', 'block', ''), 2);
});

test('spells cost mana; the killing strike awards victory without retaliation', () => {
  const cast = battle(startBattle, 'spell');
  assert.equal(cast.mp, 25);
  assert.equal(battle(cast, 'spell'), cast);
  const win = ['strike', 'strike', 'strike'].reduce(battle, cast);
  assert.deepEqual(win, { hp: 16, mp: 25, enemy: 0, damage: 5 });
  assert.equal(battle(win, 'rest'), win);
  assert.equal(battle(win, 'reset'), startBattle);
});

test('rest costs a turn and defeat is terminal until reset', () => {
  const lost = ['spell', 'rest', 'rest', 'strike'].reduce(battle, startBattle);
  assert.equal(lost.hp, 0);
  assert.equal(lost.mp, 100);
  assert.equal(battle(lost, 'spell'), lost);
  assert.equal(battle(lost, 'reset'), startBattle);
});

test('integration alias routes preserve base, query, target section, canonical path, and 404 boundaries', () => {
  assert.deepEqual(matchRoute('/docs/components/nibble-provider'), {
    page: 'docs',
    section: 'nibble-provider',
  });
  assert.deepEqual(matchRoute('/docs/components/nibble-provider/?from=hub'), {
    page: 'docs',
    section: 'nibble-provider',
  });
  assert.deepEqual(matchRoute('/docs/components/pixel-icons'), { page: 'icons' });
  assert.deepEqual(matchRoute('/docs/components/pixel-icons/?from=hub'), { page: 'icons' });

  assert.equal(canonicalRoutePath('/docs/components/nibble-provider'), '/docs');
  assert.equal(canonicalRoutePath('/docs/components/nibble-provider/'), '/docs');
  assert.equal(canonicalRoutePath('/docs/components/pixel-icons'), '/docs/icons');
  assert.equal(canonicalRoutePath('/docs/components/pixel-icons/?from=hub'), '/docs/icons');
  assert.equal(ROUTE_ALIASES['/docs/components/nibble-provider'], '/docs');
  assert.equal(ROUTE_ALIASES['/docs/components/pixel-icons'], '/docs/icons');

  assert.equal(
    stripBaseFromPath('/nibble-ui/docs/components/nibble-provider/?from=hub', '/nibble-ui/'),
    '/docs/components/nibble-provider',
  );
  assert.equal(
    withBasePath('/docs/components/pixel-icons?from=hub', '/nibble-ui/'),
    '/nibble-ui/docs/components/pixel-icons?from=hub',
  );
  assert.deepEqual(parseTarget('/docs/components/nibble-provider?from=hub#install'), {
    pathname: '/docs/components/nibble-provider',
    search: '?from=hub',
    hash: 'install',
  });

  // Animated pixel gallery route (/img) with and without trailing slash
  assert.deepEqual(matchRoute('/img'), { page: 'img' });
  assert.deepEqual(matchRoute('/img/'), { page: 'img' });
  assert.equal(canonicalRoutePath('/img/'), '/img');

  // Unknown paths must never fall back to home.
  assert.deepEqual(matchRoute('/not-a-page'), { page: 'not-found', path: '/not-a-page' });
  assert.deepEqual(matchRoute('/docs/components/a/b'), {
    page: 'not-found',
    path: '/docs/components/a/b',
  });
});

test('every user-facing Nibble link from registry.json, README.md, and llms.txt resolves without 404', () => {
  const registry = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'apps/web/public/r/registry.json'), 'utf8'),
  );
  assert.equal(registry.items.length, 126);

  // Consumer/Hub URL contract: style -> /docs, all registry:ui & registry:block -> /docs/components/<name>
  for (const item of registry.items) {
    const routePath =
      item.type === 'registry:style' ? '/docs' : `/docs/components/${item.name}`;
    const matched = matchRoute(routePath);
    assert.notEqual(matched.page, 'not-found', `registry item ${item.name} (${routePath})`);
    assert.notEqual(matched.page, 'home', `registry item ${item.name} must not fall back to home`);
    if (item.name === 'nibble-provider') {
      assert.deepEqual(matched, { page: 'docs', section: 'nibble-provider' });
    } else if (item.name === 'pixel-icons') {
      assert.deepEqual(matched, { page: 'icons' });
    } else if (item.type === 'registry:style') {
      assert.deepEqual(matched, { page: 'docs' });
    } else {
      assert.deepEqual(matched, { page: 'detail', name: item.name });
    }
  }

  // Every concrete link published in README.md and llms.txt must map to an existing asset or valid route.
  const urlPattern = /https:\/\/trungtien-org\.github\.io\/nibble-ui[^\s)"'`>]+/g;
  for (const rel of ['README.md', 'apps/web/public/llms.txt']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const urls = [...new Set(content.match(urlPattern) ?? [])].filter(
      (url) => !/[<>{}]/.test(url),
    );
    assert.ok(urls.length > 0, `expected published links in ${rel}`);
    for (const url of urls) {
      const sub = url.slice(SITE_ORIGIN.length) || '/';
      if (sub.startsWith('/r/') || sub === '/llms.txt') {
        const assetPath = path.join(ROOT, 'apps/web/public', sub.slice(1));
        assert.ok(fs.existsSync(assetPath), `missing public asset ${sub} referenced in ${rel}`);
      } else {
        const matched = matchRoute(sub);
        assert.notEqual(matched.page, 'not-found', `broken page link ${url} in ${rel}`);
      }
    }
  }
});
