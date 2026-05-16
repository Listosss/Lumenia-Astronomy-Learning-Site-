const KEY_LAST = "lumenia_last_visit_day";
const KEY_STREAK = "lumenia_visit_streak";

function ymdLocal(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function yesterdayYmdLocal() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return ymdLocal(d);
}

/**
 * Один раз за календарный день увеличивает счётчик дней подряд.
 * При streak >= 3 вызывает unlock(achievementId) для `3_days_streak`.
 */
export function recordVisitStreak(unlock) {
  const today = ymdLocal(new Date());
  const last = localStorage.getItem(KEY_LAST);
  const prevStreak = parseInt(localStorage.getItem(KEY_STREAK) || "0", 10);

  if (last === today) {
    return;
  }

  let next;
  if (!last) {
    next = 1;
  } else if (last === yesterdayYmdLocal()) {
    next = prevStreak + 1;
  } else {
    next = 1;
  }

  localStorage.setItem(KEY_LAST, today);
  localStorage.setItem(KEY_STREAK, String(next));

  if (next >= 3) {
    unlock("3_days_streak");
  }
}
