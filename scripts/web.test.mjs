import test from 'node:test';
import assert from 'node:assert/strict';
import { rank } from '../apps/web/src/lib/rank.ts';
import { battle, startBattle } from '../apps/web/src/lib/battle.ts';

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
