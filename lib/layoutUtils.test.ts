import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeSlotItemMap,
  isSameSlotOrder,
  filterProjectsByCategory,
  formatPreloaderProgress,
  shouldSkipPreloader,
} from './layoutUtils';
import { DEFAULT_PROJECT_ORDER, PROJECTS } from './portfolioData';

test('normalizeSlotItemMap accepts valid swapped project order', () => {
  const swapped = [...DEFAULT_PROJECT_ORDER];
  const firstItem = swapped[0].item;
  swapped[0] = { ...swapped[0], item: swapped[1].item };
  swapped[1] = { ...swapped[1], item: firstItem };

  const result = normalizeSlotItemMap(swapped, DEFAULT_PROJECT_ORDER);
  assert.deepEqual(result, swapped);
  assert.equal(isSameSlotOrder(result, DEFAULT_PROJECT_ORDER), false);
});

test('normalizeSlotItemMap falls back on corrupt, missing, or duplicate entries', () => {
  assert.deepEqual(normalizeSlotItemMap(null, DEFAULT_PROJECT_ORDER), DEFAULT_PROJECT_ORDER);
  assert.deepEqual(normalizeSlotItemMap([], DEFAULT_PROJECT_ORDER), DEFAULT_PROJECT_ORDER);

  const duplicate = DEFAULT_PROJECT_ORDER.map((entry, idx) =>
    idx === 1 ? { ...entry, item: DEFAULT_PROJECT_ORDER[0].item } : entry,
  );
  assert.deepEqual(normalizeSlotItemMap(duplicate, DEFAULT_PROJECT_ORDER), DEFAULT_PROJECT_ORDER);
});

test('isSameSlotOrder ignores array ordering when slot-item pairs match', () => {
  const reversed = [...DEFAULT_PROJECT_ORDER].reverse();
  assert.equal(isSameSlotOrder(reversed, DEFAULT_PROJECT_ORDER), true);
});

test('filterProjectsByCategory returns matching subset and full list for All', () => {
  const all = filterProjectsByCategory(PROJECTS, 'All');
  assert.equal(all.length, PROJECTS.length);

  const fullStack = filterProjectsByCategory(PROJECTS, 'Full-Stack');
  assert.equal(fullStack.length, 2);
  assert.ok(fullStack.every((p) => p.category === 'Full-Stack'));

  const tools = filterProjectsByCategory(PROJECTS, 'Tools');
  assert.equal(tools.length, 2);
  assert.ok(tools.every((p) => p.category === 'Tools'));
});

test('formatPreloaderProgress clamps and pads single-digit figures', () => {
  assert.equal(formatPreloaderProgress(-12), '00');
  assert.equal(formatPreloaderProgress(4), '04');
  assert.equal(formatPreloaderProgress(42.6), '43');
  assert.equal(formatPreloaderProgress(128), '100');
});

test('shouldSkipPreloader honors autostart=1 and reduced motion', () => {
  assert.equal(shouldSkipPreloader('?autostart=1', false), true);
  assert.equal(shouldSkipPreloader('autostart=1&foo=bar', false), true);
  assert.equal(shouldSkipPreloader('', true), true);
  assert.equal(shouldSkipPreloader('?foo=bar', false), false);
});
