import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCubicBezierPath,
  buildNodeEdges,
  clampNodePosition,
  computeDockScale,
  formatCoord,
  formatPreloaderProgress,
  getProjectNeighbors,
  isClickNotDrag,
  isSameNodePositions,
  normalizeNodePositions,
  shouldSkipPreloader,
} from './geometry';

test('clampNodePosition keeps coordinates inside safe drafting bounds', () => {
  assert.deepEqual(clampNodePosition({ x: -12, y: 120 }), { x: 10, y: 84 });
  assert.deepEqual(clampNodePosition({ x: 52.345, y: 44.678 }), { x: 52.35, y: 44.68 });
});

test('normalizeNodePositions accepts valid coords and falls back on corrupt data', () => {
  const defaults = {
    a: { x: 20, y: 30 },
    b: { x: 70, y: 60 },
  };
  const valid = normalizeNodePositions({ a: { x: 35, y: 45 }, b: { x: 150, y: -5 } }, defaults);
  assert.deepEqual(valid, { a: { x: 35, y: 45 }, b: { x: 90, y: 16 } });

  const corrupt = normalizeNodePositions({ a: { x: NaN, y: 'bad' } }, defaults);
  assert.deepEqual(corrupt, defaults);
  assert.equal(isSameNodePositions(corrupt, defaults), true);
  assert.equal(isSameNodePositions(valid, defaults), false);
});

test('buildNodeEdges deduplicates undirected graph connections and ignores missing IDs', () => {
  const edges = buildNodeEdges([
    { id: 'a', neighbors: ['b', 'ghost', 'a'] },
    { id: 'b', neighbors: ['a', 'c'] },
    { id: 'c', neighbors: ['b'] },
  ]);
  assert.deepEqual(edges, [
    { id: 'a--b', from: 'a', to: 'b' },
    { id: 'b--c', from: 'b', to: 'c' },
  ]);
});

test('buildCubicBezierPath outputs deterministic SVG path command', () => {
  const path = buildCubicBezierPath({ x: 10, y: 20 }, { x: 80, y: 60 }, 0.2);
  assert.match(path, /^M 10\.00 20\.00 C /);
  assert.match(path, /80\.00 60\.00$/);
});

test('isClickNotDrag separates clicks from intentional drags', () => {
  assert.equal(isClickNotDrag({ x: 100, y: 100 }, { x: 103, y: 104 }), true);
  assert.equal(isClickNotDrag({ x: 100, y: 100 }, { x: 112, y: 100 }), false);
});

test('getProjectNeighbors wraps circularly for prev and next case studies', () => {
  const list = [{ id: 'one' }, { id: 'two' }, { id: 'three' }];
  assert.deepEqual(getProjectNeighbors(list, 'one'), {
    prev: { id: 'three' },
    next: { id: 'two' },
  });
  assert.deepEqual(getProjectNeighbors(list, 'three'), {
    prev: { id: 'two' },
    next: { id: 'one' },
  });
  assert.equal(getProjectNeighbors(list, 'missing'), null);
});

test('formatCoord, formatPreloaderProgress, and shouldSkipPreloader behave predictably', () => {
  assert.equal(formatCoord(7), '007');
  assert.equal(formatCoord(142.8), '143');
  assert.equal(formatPreloaderProgress(4), '04');
  assert.equal(formatPreloaderProgress(120), '100');
  assert.equal(shouldSkipPreloader('?autostart=1', false), true);
  assert.equal(shouldSkipPreloader('', true), true);
  assert.equal(shouldSkipPreloader('', false), false);
});

test('computeDockScale magnifies hovered item and smoothly decays across neighbors', () => {
  assert.equal(computeDockScale(null, 2), 1);
  assert.equal(computeDockScale(2, 2, 1.5, 2), 1.5);
  assert.ok(computeDockScale(2, 3, 1.5, 2) > 1 && computeDockScale(2, 3, 1.5, 2) < 1.5);
  assert.equal(computeDockScale(2, 5, 1.5, 2), 1);
});
