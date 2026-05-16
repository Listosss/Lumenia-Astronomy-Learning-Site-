import { HiOutlineSearch } from "react-icons/hi";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import "./GlossarySidebar.css";

/** Элементы пагинации: числа и многоточие между разрывами. */
function buildPaginationItems(current, total) {
  if (total <= 1) return [];
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => ({ type: "page", value: i + 1 }));
  }

  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const out = [];
  let prev = 0;
  sorted.forEach((p) => {
    if (p - prev > 1) {
      out.push({ type: "dots", key: `dots-${prev}-${p}` });
    }
    out.push({ type: "page", value: p });
    prev = p;
  });

  return out;
}

function GlossarySidebar({
  searchQuery,
  onSearchChange,
  availableLetters,
  selectedLetter,
  onLetterFilter,
  onClearLetterFilter,
  terms,
  selectedId,
  onSelectTerm,
  currentPage,
  totalPages,
  onPageChange,
}) {
  const paginationItems = buildPaginationItems(currentPage, totalPages);
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <aside className="glossary-sidebar">
      <h2 className="glossary-sidebar__logo">G L O S S A R Y</h2>

      <div className="glossary-sidebar__search-row">
        <label className="glossary-sidebar__search">
          <span className="glossary-sidebar__visually-hidden">Поиск по названию термина</span>
          <input
            type="search"
            className="glossary-sidebar__input"
            placeholder="Найти термин..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoComplete="off"
          />
          <HiOutlineSearch className="glossary-sidebar__search-icon" aria-hidden />
        </label>
        {selectedLetter ? (
          <button
            type="button"
            className="glossary-sidebar__clear-letter"
            onClick={onClearLetterFilter}
            title="Сбросить фильтр по букве"
          >
            Очистить <span aria-hidden>✕</span>
          </button>
        ) : null}
      </div>

      <div className="glossary-sidebar__alpha" role="group" aria-label="Фильтр по первой букве">
        {availableLetters.map((letter) => (
          <button
            key={letter}
            type="button"
            className={`glossary-sidebar__alpha-btn${
              selectedLetter === letter ? " glossary-sidebar__alpha-btn--active" : ""
            }`}
            onClick={() => onLetterFilter(letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      <ul className="glossary-sidebar__list">
        {terms.length === 0 ? (
          <li className="glossary-sidebar__empty">Нет терминов по запросу</li>
        ) : (
          terms.map((item) => (
            <li key={item.id} className="glossary-sidebar__item">
              <button
                type="button"
                className={`glossary-sidebar__term${
                  selectedId === item.id ? " glossary-sidebar__term--active" : ""
                }`}
                onClick={() => onSelectTerm(item.id)}
              >
                {item.term}
              </button>
            </li>
          ))
        )}
      </ul>

      {totalPages > 1 ? (
        <nav className="glossary-sidebar__pager" aria-label="Страницы списка терминов">
          <button
            type="button"
            className="glossary-sidebar__pager-btn"
            disabled={!canPrev}
            aria-label="Предыдущая страница"
            onClick={() => canPrev && onPageChange(currentPage - 1)}
          >
            <IoChevronBack />
          </button>

          {paginationItems.map((item) =>
            item.type === "dots" ? (
              <span key={item.key} className="glossary-sidebar__pager-dots" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={item.value}
                type="button"
                className={`glossary-sidebar__pager-num${
                  item.value === currentPage ? " glossary-sidebar__pager-num--current" : ""
                }`}
                onClick={() => onPageChange(item.value)}
                aria-label={`Страница ${item.value}`}
                aria-current={item.value === currentPage ? "page" : undefined}
              >
                {item.value}
              </button>
            )
          )}

          <button
            type="button"
            className="glossary-sidebar__pager-btn"
            disabled={!canNext}
            aria-label="Следующая страница"
            onClick={() => canNext && onPageChange(currentPage + 1)}
          >
            <IoChevronForward />
          </button>
        </nav>
      ) : null}
    </aside>
  );
}

export default GlossarySidebar;
