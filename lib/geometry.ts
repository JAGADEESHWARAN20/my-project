import type { NodeCoord, ProjectCategory, ProjectItem } from './portfolioData';

export interface Point {
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
}

export const NODE_BOUNDS = {
  minX: 10,
  maxX: 90,
  minY: 16,
  maxY: 84,
} as const;

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampNodePosition(pos: NodeCoord): NodeCoord {
  return {
    x: Math.round(clampNumber(pos.x, NODE_BOUNDS.minX, NODE_BOUNDS.maxX) * 100) / 100,
    y: Math.round(clampNumber(pos.y, NODE_BOUNDS.minY, NODE_BOUNDS.maxY) * 100) / 100,
  };
}

export function normalizeNodePositions(
  raw: unknown,
  defaults: Record<string, NodeCoord>,
): Record<string, NodeCoord> {
  const result: Record<string, NodeCoord> = {};
  const record =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  for (const [id, fallback] of Object.entries(defaults)) {
    const candidate = record[id];
    if (
      candidate &&
      typeof candidate === 'object' &&
      'x' in candidate &&
      'y' in candidate &&
      typeof (candidate as NodeCoord).x === 'number' &&
      typeof (candidate as NodeCoord).y === 'number' &&
      Number.isFinite((candidate as NodeCoord).x) &&
      Number.isFinite((candidate as NodeCoord).y)
    ) {
      result[id] = clampNodePosition({
        x: (candidate as NodeCoord).x,
        y: (candidate as NodeCoord).y,
      });
    } else {
      result[id] = clampNodePosition(fallback);
    }
  }

  return result;
}

export function isSameNodePositions(
  a: Record<string, NodeCoord>,
  b: Record<string, NodeCoord>,
  tolerance = 0.25,
): boolean {
  const keys = Object.keys(b);
  for (const key of keys) {
    const pa = a[key];
    const pb = b[key];
    if (!pa || !pb) return false;
    if (Math.abs(pa.x - pb.x) > tolerance || Math.abs(pa.y - pb.y) > tolerance) {
      return false;
    }
  }
  return true;
}

export function buildNodeEdges(
  projects: ReadonlyArray<{ id: string; neighbors: readonly string[] }>,
): GraphEdge[] {
  const validIds = new Set(projects.map((p) => p.id));
  const seen = new Set<string>();
  const edges: GraphEdge[] = [];

  for (const project of projects) {
    for (const neighborId of project.neighbors) {
      if (!validIds.has(neighborId) || neighborId === project.id) continue;
      const pair = [project.id, neighborId].sort();
      const id = `${pair[0]}--${pair[1]}`;
      if (seen.has(id)) continue;
      seen.add(id);
      edges.push({ id, from: pair[0], to: pair[1] });
    }
  }

  return edges;
}

export function buildCubicBezierPath(
  from: Point,
  to: Point,
  bend = 0.18,
): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const cx1 = from.x + dx * 0.45 - dy * bend;
  const cy1 = from.y + dy * 0.18 + dx * bend * 0.45;
  const cx2 = from.x + dx * 0.55 + dy * bend;
  const cy2 = from.y + dy * 0.82 - dx * bend * 0.45;
  return `M ${from.x.toFixed(2)} ${from.y.toFixed(2)} C ${cx1.toFixed(2)} ${cy1.toFixed(2)}, ${cx2.toFixed(2)} ${cy2.toFixed(2)}, ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}

export function isClickNotDrag(
  start: Point,
  end: Point,
  thresholdPx = 6,
): boolean {
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  return distance <= thresholdPx;
}

export function getProjectNeighbors<T extends { id: string }>(
  projects: readonly T[],
  currentId: string,
): { prev: T; next: T } | null {
  if (projects.length === 0) return null;
  const idx = projects.findIndex((p) => p.id === currentId);
  if (idx === -1) return null;
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  return { prev, next };
}

export function filterProjectsByCategory(
  projects: readonly ProjectItem[],
  category: ProjectCategory,
): ProjectItem[] {
  if (category === 'All') return [...projects];
  return projects.filter((project) => project.category === category);
}

export function formatCoord(value: number, width = 3): string {
  const rounded = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
  return String(rounded).padStart(width, '0');
}

export function formatPreloaderProgress(progress: number): string {
  const clamped = Math.round(clampNumber(progress, 0, 100));
  return clamped < 10 ? `0${clamped}` : String(clamped);
}

export function shouldSkipPreloader(
  search: string,
  prefersReducedMotion: boolean,
): boolean {
  if (prefersReducedMotion) return true;
  const normalized = search.startsWith('?') ? search : `?${search}`;
  const params = new URLSearchParams(normalized);
  return params.get('autostart') === '1';
}

export function computeDockScale(
  pointerIndex: number | null,
  itemIndex: number,
  maxScale = 1.48,
  radius = 2.1,
): number {
  if (pointerIndex === null || !Number.isFinite(pointerIndex)) return 1;
  const distance = Math.abs(pointerIndex - itemIndex);
  if (distance >= radius) return 1;
  const normalized = Math.cos((distance / radius) * (Math.PI / 2));
  return Math.round((1 + (maxScale - 1) * normalized) * 1000) / 1000;
}
