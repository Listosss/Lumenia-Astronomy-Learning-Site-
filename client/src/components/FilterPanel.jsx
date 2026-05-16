import { HiOutlineSearch } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import "./FilterPanel.css";

const DIFFICULTY_OPTIONS = [
  { value: "", label: "Все уровни" },
  { value: "Легкий", label: "Легкий" },
  { value: "Средний", label: "Средний" },
  { value: "Сложный", label: "Сложный" },
];

function FilterPanel({
  searchQuery,
  onSearchChange,
  selectedDifficulty,
  onDifficultyChange,
  selectedTags,
  onTagRemove,
  onTagAdd,
  availableTagsToAdd,
  onReset,
}) {
  return (
    <div className="filter-panel">
      <div className="filter-panel__row">
        <label className="filter-panel__search-wrap">
          <span className="filter-panel__visually-hidden">Поиск по урокам</span>
          <HiOutlineSearch className="filter-panel__search-icon" aria-hidden />
          <input
            type="search"
            className="filter-panel__search"
            placeholder="Поиск по названию, описанию или тегам…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoComplete="off"
          />
        </label>

        <div className="filter-panel__select-wrap">
          <label htmlFor="modules-difficulty" className="filter-panel__visually-hidden">
            Сложность
          </label>
          <select
            id="modules-difficulty"
            className="filter-panel__select"
            value={selectedDifficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="filter-panel__reset" onClick={onReset}>
          Сбросить
        </button>
      </div>

      <div className="filter-panel__tag-row">
        <label htmlFor="modules-add-tag" className="filter-panel__tag-add-label">
          Теги:
        </label>
        <select
          id="modules-add-tag"
          className="filter-panel__tag-select"
          value=""
          onChange={(e) => {
            const v = e.target.value;
            if (v) onTagAdd(v);
            e.target.value = "";
          }}
          aria-label="Добавить тег к фильтру"
        >
          <option value="">Добавить тег…</option>
          {availableTagsToAdd.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {selectedTags.length > 0 ? (
        <div className="filter-panel__selected" role="list" aria-label="Выбранные теги">
          {selectedTags.map((tag, index) => (
            <span
              key={tag}
              className={`filter-panel__chip ${
                index % 2 === 0 ? "filter-panel__chip--mint" : "filter-panel__chip--sky"
              }`}
              role="listitem"
            >
              <span className="filter-panel__chip-text">{tag}</span>
              <button
                type="button"
                className="filter-panel__chip-remove"
                onClick={() => onTagRemove(tag)}
                aria-label={`Убрать тег ${tag}`}
              >
                <IoClose aria-hidden />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default FilterPanel;
