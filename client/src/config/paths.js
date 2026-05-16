/** Личный кабинет — при смене адреса обновите здесь и в `App.jsx`. */
export const ACCOUNT_PATH = "/account";

/** Настройки профиля. */
export const SETTINGS_PATH = "/settings";

/** Страница модулей (уроков). */
export const MODULES_PATH = "/modules";
export const LESSON_PATH_PATTERN = "/modules/:lessonId";

export function lessonPath(lessonId) {
  return `${MODULES_PATH}/${lessonId}`;
}

/** Страница глоссария. */
export const GLOSSARY_PATH = "/glossary";
export const ADMIN_PATH = "/admin";

/** Якорь блока «Наша миссия» на главной (Header / Footer «О нас»). */
export const HOME_MISSION_SECTION_ID = "our-mission";
export const HOME_MISSION_LINK = `/#${HOME_MISSION_SECTION_ID}`;
