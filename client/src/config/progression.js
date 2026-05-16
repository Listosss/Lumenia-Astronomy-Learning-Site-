/** Опыт на один уровень (как на странице профиля). */
export const XP_PER_LEVEL = 500;

/**
 * Уровень из суммарного опыта: 0–499 → 1, 500–999 → 2, …
 */
export function levelFromExperience(experience) {
  const e = Math.max(0, Number(experience) || 0);
  return Math.max(1, Math.floor(e / XP_PER_LEVEL) + 1);
}
