import { useEffect, useMemo, useState } from "react";
import "./Quiz.css";

function Quiz({ lesson, onQuestionResolved, onComplete, onProgressChange }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hadMistake, setHadMistake] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptNumber, setAttemptNumber] = useState(1);

  const question = lesson.questions[questionIndex];
  const totalQuestions = lesson.questions.length;
  const isLastQuestion = questionIndex === totalQuestions - 1;

  useEffect(() => {
    onProgressChange(questionIndex);
  }, [onProgressChange, questionIndex]);

  const options = useMemo(() => question.options ?? [], [question.options]);

  const handleSubmit = () => {
    if (selectedOption == null) return;

    const isCorrect = selectedOption === question.correct;
    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      setHadMistake(true);
    }

    onQuestionResolved(question, isCorrect);

    if (isLastQuestion) {
      const finalCorrect = isCorrect ? correctCount + 1 : correctCount;
      const scorePercent = Math.round((finalCorrect / totalQuestions) * 100);
      onComplete({
        scorePercent,
        hadMistake: hadMistake || !isCorrect,
        attemptNumber,
      });
      return;
    }

    setSelectedOption(null);
    setQuestionIndex((prev) => prev + 1);
  };

  const handleBack = () => {
    if (questionIndex === 0) return;
    setQuestionIndex((prev) => prev - 1);
    setSelectedOption(null);
  };

  const handleRestart = () => {
    setAttemptNumber((prev) => prev + 1);
    setQuestionIndex(0);
    setSelectedOption(null);
    setHadMistake(false);
    setCorrectCount(0);
  };

  return (
    <section className="quiz-card" aria-label="Тест по уроку">
      <div className="quiz-card__media-wrap">
        <img className="quiz-card__media" src={lesson.quizImageUrl} alt={lesson.title} />
      </div>

      <div className="quiz-card__content">
        <p className="quiz-card__counter">
          Вопрос {questionIndex + 1} / {totalQuestions}
        </p>
        <h2 className="quiz-card__question">{question.text}</h2>

        <fieldset className="quiz-card__answers">
          <legend className="quiz-card__legend">Ваш ответ:</legend>
          {options.map((option, idx) => (
            <label key={option} className="quiz-card__option">
              <input
                className="quiz-card__radio"
                type="radio"
                name={`question-${question.id}`}
                checked={selectedOption === idx}
                onChange={() => setSelectedOption(idx)}
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>

        <div className="quiz-card__actions">
          <button type="button" className="quiz-card__btn quiz-card__btn--ghost" onClick={handleBack}>
            Назад
          </button>
          <button
            type="button"
            className="quiz-card__btn quiz-card__btn--primary"
            onClick={handleSubmit}
            disabled={selectedOption == null}
          >
            {isLastQuestion ? "Завершить тест" : "Ответить"}
          </button>
        </div>

        <button type="button" className="quiz-card__restart" onClick={handleRestart}>
          Начать тест заново
        </button>
      </div>
    </section>
  );
}

export default Quiz;
