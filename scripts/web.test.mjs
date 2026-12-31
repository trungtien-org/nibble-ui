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
import {
  WALLPAPER_PRESETS,
  buildWallpaperFilename,
  computeWallpaperRect,
  resolveWallpaperSize,
} from '../apps/web/src/lib/wallpaper-export.ts';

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
  assert.equal(registry.items.length, 128);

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

test('wallpaper presets and geometry cover Phone, QHD+, Laptop, 4K, Ultrawide, and Native 4x', () => {
  const byId = new Map(WALLPAPER_PRESETS.map((p) => [p.id, p]));
  assert.equal(WALLPAPER_PRESETS.length, 6);
  assert.deepEqual(
    { w: byId.get('phone').width, h: byId.get('phone').height },
    { w: 1170, h: 2532 },
  );
  assert.deepEqual(
    { w: byId.get('phone-qhd').width, h: byId.get('phone-qhd').height },
    { w: 1440, h: 3200 },
  );
  assert.deepEqual(
    { w: byId.get('laptop').width, h: byId.get('laptop').height },
    { w: 1920, h: 1080 },
  );
  assert.deepEqual(
    { w: byId.get('desktop-4k').width, h: byId.get('desktop-4k').height },
    { w: 3840, h: 2160 },
  );
  assert.deepEqual(
    { w: byId.get('ultrawide').width, h: byId.get('ultrawide').height },
    { w: 3440, h: 1440 },
  );
  assert.deepEqual(resolveWallpaperSize(640, 360, byId.get('native-4x')), {
    width: 2560,
    height: 1440,
  });

  // 16:9 landscape -> vertical phone cover crops left/right symmetrically & fills canvas
  const phoneCover = computeWallpaperRect(640, 360, 1170, 2532, 'cover');
  assert.equal(phoneCover.dx, 0);
  assert.equal(phoneCover.dy, 0);
  assert.equal(phoneCover.dw, 1170);
  assert.equal(phoneCover.dh, 2532);
  assert.equal(phoneCover.sy, 0);
  assert.equal(phoneCover.sh, 360);
  assert.ok(phoneCover.sw < 640 && phoneCover.sw > 0);
  assert.ok(Math.abs(phoneCover.sx * 2 + phoneCover.sw - 640) < 0.001);

  // 16:9 landscape -> vertical phone contain preserves full artwork centered with vertical bars
  const phoneContain = computeWallpaperRect(640, 360, 1170, 2532, 'contain');
  assert.equal(phoneContain.sx, 0);
  assert.equal(phoneContain.sy, 0);
  assert.equal(phoneContain.sw, 640);
  assert.equal(phoneContain.sh, 360);
  assert.equal(phoneContain.dx, 0);
  assert.equal(phoneContain.dw, 1170);
  assert.ok(phoneContain.dh < 2532 && phoneContain.dy > 0);

  // 4:5 portrait -> 4K desktop cover crops top/bottom symmetrically
  const desktopCover = computeWallpaperRect(480, 600, 3840, 2160, 'cover');
  assert.equal(desktopCover.sx, 0);
  assert.equal(desktopCover.sw, 480);
  assert.equal(desktopCover.dw, 3840);
  assert.equal(desktopCover.dh, 2160);
  assert.ok(desktopCover.sh < 600 && desktopCover.sy > 0);

  // 16:9 landscape -> 21:9 ultrawide contain centers with left/right bars
  const ultraContain = computeWallpaperRect(640, 360, 3440, 1440, 'contain');
  assert.equal(ultraContain.dy, 0);
  assert.equal(ultraContain.dh, 1440);
  assert.ok(ultraContain.dw < 3440 && ultraContain.dx > 0);

  assert.equal(
    buildWallpaperFilename('sea-town-riviera', 'desktop-4k', 'cover', '64bit'),
    'sea-town-riviera-desktop-4k-cover-64bit.png',
  );
});
