/**
 * Справочник достижений (имитация таблицы Achievements).
 * imageUrl — `public/images/achievements/*.png`.
 *
 * Триггеры (где вызывать unlockAchievement):
 * - view_solar_system — SolarSystemScene: при монтировании 3D-модели (модальное окно на главной).
 * - first_lesson — после успешного прохождения первого квиза урока (будущий экран урока).
 * - perfect_test — тест 100% с первой попытки без ошибок (будущий компонент квиза).
 * - finish_module — последний урок модуля отмечен пройденным (ModulesPage / прогресс).
 * - reach_level_5 — автоматически в AchievementContext при level >= 5.
 * - glossary_5_terms — GlossaryPage: 5 уникальных просмотренных терминов.
 * - 3_days_streak — при логине: три календарных дня посещений подряд (localStorage).
 * - night_owl — завершение урока в 0–6 ч (будущий обработчик «урок завершён»).
 * - visit_404 — NotFoundPage: useEffect при открытии страницы 404.
 */
export const ALL_ACHIEVEMENTS = [
  {
    id: "view_solar_system",
    title: "Рассмотреть Солнечную систему",
    xpReward: 50,
    imageUrl: "/images/achievements/planets.png",
  },
  {
    id: "first_lesson",
    title: "Успешно завершить первый урок",
    xpReward: 60,
    imageUrl: "/images/achievements/flag.png",
  },
  {
    id: "perfect_test",
    title: "Пройти тест на 100% с первой попытки",
    xpReward: 100,
    imageUrl: "/images/achievements/trophy.png",
  },
  {
    id: "finish_module",
    title: "Завершить все уроки в одном модуле",
    xpReward: 120,
    imageUrl: "/images/achievements/checklist.png",
  },
  {
    id: "reach_level_5",
    title: "Достигнуть 5-го уровня",
    xpReward: 150,
    imageUrl: "/images/achievements/calendar.png",
  },
  {
    id: "glossary_5_terms",
    title: "Просмотреть 5 терминов в Глоссарии",
    xpReward: 80,
    imageUrl: "/images/achievements/book.png",
  },
  {
    id: "3_days_streak",
    title: "Заходить на сайт 3 дня подряд",
    xpReward: 100,
    imageUrl: "/images/achievements/calendar.png",
  },
  {
    id: "night_owl",
    title: "Пройти урок в ночное время",
    xpReward: 50,
    imageUrl: "/images/achievements/window.png",
  },
  {
    id: "visit_404",
    title: "Попасть на страницу 404",
    xpReward: 40,
    imageUrl: "/images/achievements/map.png",
  },
];

export function getAchievementById(id) {
  return ALL_ACHIEVEMENTS.find((a) => a.id === id) ?? null;
}
