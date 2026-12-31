export interface FlipDelta {
  dx: number;
  dy: number;
  sx: number;
  sy: number;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Formats preloader progress as a clamped integer string without trailing decimals.
 */
export function formatPreloaderPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Determines whether the preloader + intro sequence should be bypassed immediately
 * for accessibility (prefers-reduced-motion) or automated verification (?autostart=1).
 */
export function shouldSkipIntro(search: string, reducedMotion: boolean): boolean {
  if (reducedMotion) return true;
  if (!search) return false;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

/**
 * Sanitizes a persisted Swapy slot->item order record against the canonical list of
 * bento slots and item IDs. Any missing, duplicate, or corrupt entries cleanly fall back.
 */
export function sanitizeSlotOrder(
  candidate: unknown,
  defaultOrder: Record<string, string>,
): Record<string, string> {
  const slotKeys = Object.keys(defaultOrder);
  const validItems = new Set(Object.values(defaultOrder));

  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { ...defaultOrder };
  }

  const record = candidate as Record<string, unknown>;
  const usedItems = new Set<string>();
  const resolved: Record<string, string> = {};

  for (const slot of slotKeys) {
    const value = record[slot];
    if (typeof value === 'string' && validItems.has(value) && !usedItems.has(value)) {
      resolved[slot] = value;
      usedItems.add(value);
    } else {
      return { ...defaultOrder };
    }
  }

  if (usedItems.size !== validItems.size) {
    return { ...defaultOrder };
  }

  return resolved;
}

/**
 * Computes the shared-element FLIP transform delta from a source card rectangle
 * to the padded target full-frame modal rectangle.
 */
export function computeFlipDelta(fromRect: RectLike, toRect: RectLike): FlipDelta {
  if (
    !fromRect ||
    !toRect ||
    toRect.width <= 0 ||
    toRect.height <= 0 ||
    fromRect.width <= 0 ||
    fromRect.height <= 0
  ) {
    return { dx: 0, dy: 0, sx: 1, sy: 1 };
  }

  const fromCenterX = fromRect.left + fromRect.width / 2;
  const fromCenterY = fromRect.top + fromRect.height / 2;
  const toCenterX = toRect.left + toRect.width / 2;
  const toCenterY = toRect.top + toRect.height / 2;

  return {
    dx: Math.round((fromCenterX - toCenterX) * 100) / 100,
    dy: Math.round((fromCenterY - toCenterY) * 100) / 100,
    sx: Math.round(Math.max(0.08, fromRect.width / toRect.width) * 1000) / 1000,
    sy: Math.round(Math.max(0.08, fromRect.height / toRect.height) * 1000) / 1000,
  };
}

/**
 * Returns the previous or next project ID with circular wrap-around.
 */
export function getAdjacentProjectId(
  ids: string[],
  currentId: string,
  direction: 'prev' | 'next',
): string | null {
  if (!ids.length) return null;
  const idx = ids.indexOf(currentId);
  if (idx === -1) return ids[0];
  if (direction === 'next') {
    return ids[(idx + 1) % ids.length];
  }
  return ids[(idx - 1 + ids.length) % ids.length];
}

/**
 * Filters projects by category tab inside the expanded Projects folder modal.
 */
export function filterProjectsByCategory<T extends { category: string }>(
  projects: T[],
  category: string,
): T[] {
  if (!category || category === 'All') return projects;
  return projects.filter((project) => project.category === category);
}

