import type { ProjectCategory, ProjectItem } from './portfolioData';

export interface SlotItemEntry {
  slot: string;
  item: string;
}

/**
 * Validates a saved Swapy slot-item mapping against the current canonical slots
 * and items so adding, renaming, or removing cards never corrupts localStorage state.
 */
export function normalizeSlotItemMap(
  candidate: unknown,
  fallback: SlotItemEntry[],
): SlotItemEntry[] {
  if (!Array.isArray(candidate) || candidate.length !== fallback.length) {
    return fallback.map((entry) => ({ ...entry }));
  }

  const validSlots = new Set(fallback.map((e) => e.slot));
  const validItems = new Set(fallback.map((e) => e.item));
  const seenSlots = new Set<string>();
  const seenItems = new Set<string>();
  const normalized: SlotItemEntry[] = [];

  for (const raw of candidate) {
    if (
      !raw ||
      typeof raw !== 'object' ||
      typeof (raw as SlotItemEntry).slot !== 'string' ||
      typeof (raw as SlotItemEntry).item !== 'string'
    ) {
      return fallback.map((entry) => ({ ...entry }));
    }

    const { slot, item } = raw as SlotItemEntry;
    if (
      !validSlots.has(slot) ||
      !validItems.has(item) ||
      seenSlots.has(slot) ||
      seenItems.has(item)
    ) {
      return fallback.map((entry) => ({ ...entry }));
    }

    seenSlots.add(slot);
    seenItems.add(item);
    normalized.push({ slot, item });
  }

  return normalized;
}

export function isSameSlotOrder(a: SlotItemEntry[], b: SlotItemEntry[]): boolean {
  if (a.length !== b.length) return false;
  const mapA = new Map(a.map((entry) => [entry.slot, entry.item]));
  for (const entry of b) {
    if (mapA.get(entry.slot) !== entry.item) return false;
  }
  return true;
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: ProjectCategory,
): ProjectItem[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function formatPreloaderProgress(progress: number): string {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return clamped < 10 ? `0${clamped}` : `${clamped}`;
}

export function shouldSkipPreloader(search: string, prefersReducedMotion: boolean): boolean {
  if (prefersReducedMotion) return true;
  if (!search) return false;
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  return params.get('autostart') === '1';
}
