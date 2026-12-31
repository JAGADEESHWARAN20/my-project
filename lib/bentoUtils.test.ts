import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPreloaderPercent,
  shouldSkipIntro,
  sanitizeSlotOrder,
  computeFlipDelta,
  getAdjacentProjectId,
  filterProjectsByCategory,
} from './bentoUtils.ts';

test('formatPreloaderPercent clamps values cleanly to 0..100 integer range', () => {
  assert.equal(formatPreloaderPercent(-12), 0);
  assert.equal(formatPreloaderPercent(43.6), 44);
  assert.equal(formatPreloaderPercent(128), 100);
  assert.equal(formatPreloaderPercent(Number.NaN), 0);
});

test('shouldSkipIntro honors reduced motion and ?autostart=1', () => {
  assert.equal(shouldSkipIntro('', false), false);
  assert.equal(shouldSkipIntro('?autostart=1', false), true);
  assert.equal(shouldSkipIntro('foo=bar&autostart=1', false), true);
  assert.equal(shouldSkipIntro('?autostart=0', false), false);
  assert.equal(shouldSkipIntro('', true), true);
});

test('sanitizeSlotOrder accepts valid permutations and falls back on corrupt data', () => {
  const defaults = { a: 'identity', b: 'flux', c: 'shop' };
  const swapped = { a: 'shop', b: 'identity', c: 'flux' };

  assert.deepEqual(sanitizeSlotOrder(swapped, defaults), swapped);
  assert.deepEqual(sanitizeSlotOrder({ a: 'shop', b: 'shop', c: 'flux' }, defaults), defaults);
  assert.deepEqual(sanitizeSlotOrder({ a: 'unknown', b: 'flux', c: 'shop' }, defaults), defaults);
  assert.deepEqual(sanitizeSlotOrder(['a', 'b', 'c'], defaults), defaults);
  assert.deepEqual(sanitizeSlotOrder(null, defaults), defaults);
});

test('computeFlipDelta produces accurate center translation and scale ratios', () => {
  const from = { left: 100, top: 100, width: 200, height: 100 };
  const to = { left: 200, top: 100, width: 800, height: 600 };
  const delta = computeFlipDelta(from, to);

  // from center (200, 150) - to center (600, 400) = (-400, -250)
  assert.equal(delta.dx, -400);
  assert.equal(delta.dy, -250);
  assert.equal(delta.sx, 0.25);
  assert.equal(delta.sy, 0.167);
});

test('computeFlipDelta returns identity on invalid zero rectangles', () => {
  assert.deepEqual(
    computeFlipDelta({ left: 0, top: 0, width: 0, height: 100 }, { left: 0, top: 0, width: 500, height: 500 }),
    { dx: 0, dy: 0, sx: 1, sy: 1 },
  );
});

test('getAdjacentProjectId wraps circularly in both directions', () => {
  const ids = ['shop', 'movie', 'threejs'];
  assert.equal(getAdjacentProjectId(ids, 'shop', 'prev'), 'threejs');
  assert.equal(getAdjacentProjectId(ids, 'threejs', 'next'), 'shop');
  assert.equal(getAdjacentProjectId(ids, 'movie', 'next'), 'threejs');
  assert.equal(getAdjacentProjectId([], 'shop', 'next'), null);
});

test('filterProjectsByCategory filters accurately and returns all for All', () => {
  const items = [
    { id: '1', category: 'Full-Stack' },
    { id: '2', category: 'UI & Creative' },
    { id: '3', category: 'Tools' },
    { id: '4', category: 'Full-Stack' },
  ];
  assert.equal(filterProjectsByCategory(items, 'All').length, 4);
  assert.equal(filterProjectsByCategory(items, '').length, 4);
  assert.deepEqual(
    filterProjectsByCategory(items, 'Full-Stack').map((p) => p.id),
    ['1', '4'],
  );
  assert.deepEqual(
    filterProjectsByCategory(items, 'Tools').map((p) => p.id),
    ['3'],
  );
});
