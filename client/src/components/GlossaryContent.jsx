import "./GlossaryContent.css";

function GlossaryContent({ term }) {
  if (!term) {
    return (
      <div className="glossary-content">
        <p className="glossary-content__placeholder">
          Нет терминов по текущему фильтру. Измените поиск или выберите другую букву алфавита.
        </p>
      </div>
    );
  }

  const paragraphs = term.description.split(/\n\n+/).filter(Boolean);

  return (
    <article className="glossary-content">
      <header className="glossary-content__header">
        <div className="glossary-content__thumb">
          <img
            className="glossary-content__img"
            src={term.image}
            alt={term.term}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="glossary-content__intro">
          <h1 className="glossary-content__title">{term.term}</h1>
          <p className="glossary-content__short">{term.short_description}</p>
        </div>
      </header>

      <div className="glossary-content__body">
        {paragraphs.map((p, i) => (
          <p key={i} className="glossary-content__text">
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}

export default GlossaryContent;
