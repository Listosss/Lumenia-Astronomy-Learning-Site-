import "./LumeniaAdvantages.css";

const advantages = [
  {
    title: "Модель Солнечной системы",
    text: "Вращайте планеты и изучайте их характеристики.",
    glow: "violet",
  },
  {
    title: "Модульные уроки",
    text: "Каждый модуль - это небольшой шаг в вашем большом космическом путешествии",
    glow: "blue",
  },
  {
    title: "Глоссарий",
    text: 'Что такое "красный гигант"? Все сложные термины объясняются в нашем глоссарии.',
    glow: "mint",
  },
  {
    title: "Прогресс",
    text: "Отслеживайте, сколько тем вы уже изучили. Мы поможем не сбиться на пути к звёздам",
    glow: "blue",
  },
];

const LumeniaAdvantages = () => {
  return (
    <section className="lumenia-advantages">
      <div className="lumenia-advantages__container">
        <h2 className="lumenia-advantages__title">Узнавайте новое с Lumenia</h2>
        <p className="lumenia-advantages__subtitle">Что вас ждет?</p>

        <div className="lumenia-advantages__grid">
          {advantages.map((item) => (
            <article
              key={item.title}
              className={`lumenia-advantages__card lumenia-advantages__card--${item.glow}`}
            >
              <h3 className="lumenia-advantages__card-title">{item.title}</h3>
              <p className="lumenia-advantages__card-text">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LumeniaAdvantages;
