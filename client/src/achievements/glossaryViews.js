const GLOSSARY_VIEWED_KEY = "lumenia_glossary_viewed_term_ids";

/**
 * Добавляет id просмотренного термина, возвращает число уникальных просмотров.
 */
export function recordGlossaryTermViewed(termId) {
  if (!termId) return 0;
  try {
    const raw = localStorage.getItem(GLOSSARY_VIEWED_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return 0;
    if (!arr.includes(termId)) {
      arr.push(termId);
      localStorage.setItem(GLOSSARY_VIEWED_KEY, JSON.stringify(arr));
    }
    return arr.length;
  } catch {
    return 0;
  }
}
