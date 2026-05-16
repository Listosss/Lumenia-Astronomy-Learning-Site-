import "./AchievementCard.css";

function AchievementCard({ achievement, unlocked }) {
  const { title, xpReward, imageUrl } = achievement;

  return (
    <article
      className={`achievement-card${unlocked ? "" : " achievement-card--locked"}`}
      aria-label={unlocked ? title : `${title} (заблокировано)`}
    >
      <div className="achievement-card__inner">
        <img className="achievement-card__img" src={imageUrl} alt="" loading="lazy" decoding="async" />
        <div className="achievement-card__shade" aria-hidden />
        <span
          className={`achievement-card__xp${unlocked ? "" : " achievement-card__xp--locked"}`}
        >
          +{xpReward} XP
        </span>
        <h3 className="achievement-card__title">{title}</h3>
      </div>
    </article>
  );
}

export default AchievementCard;
