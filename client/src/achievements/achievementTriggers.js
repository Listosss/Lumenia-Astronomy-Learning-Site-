/**
 * Точки вызова разблокировки из кода вне React (или из будущих экранов).
 * Диспатчит событие — обрабатывает AchievementProvider.
 */
import { ACHIEVEMENT_UNLOCK_EVENT } from "../context/achievementEvents";

export function requestUnlockAchievement(id) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ACHIEVEMENT_UNLOCK_EVENT, { detail: { id } }));
}

/** После прохождения первого квиза (подключить в экран урока / квиза). */
export function triggerFirstLessonComplete() {
  requestUnlockAchievement("first_lesson");
}

/**
 * Тест на 100% с первой попытки без ошибок.
 * @param {{ scorePercent: number, attemptNumber: number, hadMistake: boolean }} result
 */
export function triggerPerfectTest(result) {
  if (
    result.scorePercent === 100 &&
    result.attemptNumber === 1 &&
    !result.hadMistake
  ) {
    requestUnlockAchievement("perfect_test");
  }
}

/** Все уроки модуля пройдены (вызвать при установке флага последнего урока). */
export function triggerFinishModule() {
  requestUnlockAchievement("finish_module");
}

/** Урок завершён ночью (0–6 ч локального времени). */
export function triggerNightOwlIfNight() {
  const h = new Date().getHours();
  if (h >= 0 && h < 6) {
    requestUnlockAchievement("night_owl");
  }
}
