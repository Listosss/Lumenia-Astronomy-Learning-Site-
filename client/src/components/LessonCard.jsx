import { HiBookmark, HiCheck } from "react-icons/hi";
import { Link } from "react-router-dom";
import { lessonPath } from "../config/paths";
import { useAuth } from "../context/useAuth";
import "./LessonCard.css";

const TAG_CLASS = ["lesson-card__tag--mint", "lesson-card__tag--lavender", "lesson-card__tag--sky"];

function LessonCard({
  lesson,
  tagClassIndex = 0,
  completed = false,
  className = "",
  remainingXp = null,
  isXpCompleted = false,
}) {
  const { title, lead, description, difficulty, duration, tags, imageUrl } = lesson;
  const normalizedLead = String(lead || "").trim();
  const normalizedDescription = String(description || "").trim();
  const showLead =
    normalizedLead.length > 0 &&
    normalizedLead.toLocaleLowerCase("ru") !== normalizedDescription.toLocaleLowerCase("ru");

  const { isAuthenticated } = useAuth();
  const lessonCtaTo = isAuthenticated ? lessonPath(lesson.id) : "/login";

  return (
    <article className={`lesson-card ${className}`.trim()}>
      <div className="lesson-card__media">
        <img
          className="lesson-card__img"
          src={imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="lesson-card__body">
        <h3 className="lesson-card__title">{title}</h3>

        <div className="lesson-card__meta" aria-label="Длительность и сложность">
          <span className="lesson-card__pill lesson-card__pill--duration">
            <HiBookmark className="lesson-card__meta-icon" aria-hidden />
            <span>{duration}</span>
          </span>
          <span className="lesson-card__pill lesson-card__pill--difficulty">{difficulty}</span>
        </div>

        <ul className="lesson-card__tags">
          {tags.map((tag, i) => (
            <li
              key={tag}
              className={`lesson-card__tag ${TAG_CLASS[(tagClassIndex + i) % TAG_CLASS.length]}`}
            >
              {tag}
            </li>
          ))}
        </ul>

        {showLead ? <p className="lesson-card__lead">{lead}</p> : null}

        <p className="lesson-card__description">{description}</p>

        {remainingXp != null ? (
          <div className={`lesson-card__xp-pill ${isXpCompleted ? "lesson-card__xp-pill--done" : ""}`}>
            {isXpCompleted ? (
              <>
                <HiCheck aria-hidden />
                <span>XP получен</span>
              </>
            ) : (
              <span>{remainingXp} XP</span>
            )}
          </div>
        ) : null}

        <div className="lesson-card__footer">
          <div className="lesson-card__status">{completed ? "Урок пройден" : "Новый урок"}</div>
          <Link
            to={lessonCtaTo}
            className={`lesson-card__cta ${completed ? "lesson-card__cta--repeat" : ""}`}
          >
            {completed ? "Повторить" : "Начать"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default LessonCard;
