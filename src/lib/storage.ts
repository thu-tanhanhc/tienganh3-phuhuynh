const STARS_KEY = 'ta3_unit_stars_v1';
const CHECKLIST_KEY = 'ta3_review_checklist_v1';
const PARENT_STEPS_KEY = 'ta3_parent_steps_v1';

export type UnitStarsMap = Record<number, number>;

export function getUnitStars(): UnitStarsMap {
  try {
    const raw = localStorage.getItem(STARS_KEY);
    return raw ? (JSON.parse(raw) as UnitStarsMap) : {};
  } catch {
    return {};
  }
}

export function saveUnitStars(unitId: number, stars: number): UnitStarsMap {
  const current = getUnitStars();
  const best = Math.max(current[unitId] ?? 0, stars);
  const updated = { ...current, [unitId]: best };
  try {
    localStorage.setItem(STARS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors in restricted webviews
  }
  return updated;
}

export function getReviewChecklist(reviewId: number): Record<number, boolean> {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    const all = raw ? (JSON.parse(raw) as Record<number, Record<number, boolean>>) : {};
    return all[reviewId] ?? {};
  } catch {
    return {};
  }
}

export function saveReviewChecklist(
  reviewId: number,
  checked: Record<number, boolean>
): void {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    const all = raw ? (JSON.parse(raw) as Record<number, Record<number, boolean>>) : {};
    all[reviewId] = checked;
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getParentStepDone(unitId: number): Record<number, boolean> {
  try {
    const raw = localStorage.getItem(PARENT_STEPS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<number, Record<number, boolean>>) : {};
    return all[unitId] ?? {};
  } catch {
    return {};
  }
}

export function saveParentStepDone(
  unitId: number,
  done: Record<number, boolean>
): void {
  try {
    const raw = localStorage.getItem(PARENT_STEPS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<number, Record<number, boolean>>) : {};
    all[unitId] = done;
    localStorage.setItem(PARENT_STEPS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}
