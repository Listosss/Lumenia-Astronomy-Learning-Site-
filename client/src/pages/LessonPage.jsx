import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Quiz from "../components/Quiz";
import { triggerFirstLessonComplete, triggerFinishModule, triggerNightOwlIfNight, triggerPerfectTest } from "../achievements/achievementTriggers";
import api from "../api/axios";
import { MODULES_PATH } from "../config/paths";
import { getLessonById, LESSONS } from "../data/lessonsData";
import { useAchievements } from "../context/useAchievements";
import { useAuth } from "../context/useAuth";
import "./LessonPage.css";

function lessonProgressPercent(phase, theoryIndex, quizIndex, lesson) {
  const totalSteps = lesson.theoryPages.length + lesson.questions.length;
  if (totalSteps === 0) return 0;
  if (phase === "result") return 100;
  if (phase === "theory") return Math.round(((theoryIndex + 1) / totalSteps) * 100);
  return Math.round(((lesson.theoryPages.length + quizIndex + 1) / totalSteps) * 100);
}

function mapApiLesson(lesson, chapter) {
  return {
    id: lesson.id,
    slug: lesson.slug,
    chapterId: chapter.id,
    chapter: chapter.title,
    title: lesson.title,
    description: lesson.description,
    difficulty: lesson.difficulty,
    duration: lesson.duration || "20 мин",
    tags: Array.isArray(lesson.tags) ? lesson.tags : [],
    imageUrl: lesson.imageUrl,
    quizImageUrl: lesson.quizImageUrl || lesson.imageUrl,
    baseXP: lesson.baseXP ?? 50,
    theoryPages: Array.isArray(lesson.theory) ? lesson.theory : [],
    questions: Array.isArray(lesson.questions) ? lesson.questions : [],
    chapterLessonIds: (chapter.lessons ?? []).map((item) => item.id),
  };
}

function LessonPage() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const { user } = useAchievements();
  const { isAuthenticated, refreshUser } = useAuth();

  const fallbackLesson = useMemo(() => getLessonById(lessonId), [lessonId]);
  const [lesson, setLesson] = useState(fallbackLesson);
  const [loadingLesson, setLoadingLesson] = useState(true);
  const [totalLessonsCount, setTotalLessonsCount] = useState(LESSONS.length);
  const [phase, setPhase] = useState("theory");
  const [theoryIndex, setTheoryIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const pendingQuestionAwardsRef = useRef([]);
  const [result, setResult] = useState(null);
  const [showAbortModal, setShowAbortModal] = useState(false);

  useEffect(() => {
    let active = true;
    const loadLesson = async () => {
      setLoadingLesson(true);
      try {
        const response = await api.get("/chapters");
        const chapters = response.data ?? [];
        const lessons = chapters.flatMap((chapter) =>
          (chapter.lessons ?? []).map((item) => mapApiLesson(item, chapter))
        );
        const found = lessons.find((item) => item.id === lessonId || item.slug === lessonId) ?? null;
        if (active) {
          setLesson(found ?? fallbackLesson);
          setTotalLessonsCount(lessons.length || LESSONS.length);
        }
      } catch {
        if (active) {
          setLesson(fallbackLesson);
          setTotalLessonsCount(LESSONS.length);
        }
      } finally {
        if (active) setLoadingLesson(false);
      }
    };
    loadLesson();
    return () => {
      active = false;
    };
  }, [fallbackLesson, lessonId]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setPhase("theory");
      setTheoryIndex(0);
      setQuizIndex(0);
      setSessionXp(0);
      pendingQuestionAwardsRef.current = [];
      setResult(null);
      setShowAbortModal(false);
    });
    return () => cancelAnimationFrame(rafId);
  }, [lessonId]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (loadingLesson) return null;
  if (!lesson) return <Navigate to={MODULES_PATH} replace />;
  if (!user) return null;

  const currentTheoryPage = lesson.theoryPages[theoryIndex];
  const progressPercent = lessonProgressPercent(phase, theoryIndex, quizIndex, lesson);

  const handleStartQuiz = async () => {
    try {
      const response = await api.post("/progress", {
        lessonId: lesson.id,
        theoryCompleted: true,
        questionRewards: [],
      });
      const gained = Number(response.data?.earnedNow || 0);
      if (gained > 0) {
        setSessionXp((prev) => prev + gained);
        triggerNightOwlIfNight();
      }
      await refreshUser();
    } catch {
      // keep UI responsive even if network failed
    } finally {
      setPhase("quiz");
    }
  };

  const handleQuestionResolved = (question, isCorrect) => {
    if (!isCorrect) return;

    const questionRewardId = `${lesson.id}:${question.id}`;
    if (user?.awardedQuestions?.includes(questionRewardId)) return;
    if (pendingQuestionAwardsRef.current.some((item) => item.id === questionRewardId)) return;

    const nextAwards = [
      ...pendingQuestionAwardsRef.current,
      { id: questionRewardId, xp: question.xp },
    ];
    pendingQuestionAwardsRef.current = nextAwards;
  };

  const handleQuizComplete = async ({ scorePercent, hadMistake, attemptNumber }) => {
    const awardsToSave = pendingQuestionAwardsRef.current;
    try {
      const response = await api.post("/progress", {
        lessonId: lesson.id,
        theoryCompleted: true,
        quizCompleted: true,
        correctAnswers: Math.round((scorePercent / 100) * lesson.questions.length),
        questionRewards: awardsToSave,
      });
      const gainedQuizXp = Number(response.data?.earnedNow || 0);
      if (gainedQuizXp > 0) setSessionXp((prev) => prev + gainedQuizXp);
      await refreshUser();
    } catch {
      // keep flow even if saving failed
    }

    triggerFirstLessonComplete();

    const after = await refreshUser().catch(() => user);
    const completedAfter = new Set(after?.completedLessons ?? []);
    completedAfter.add(lesson.id);
    const chapterLessonIds = lesson.chapterLessonIds ?? [];
    if (
      chapterLessonIds.length > 0
        ? chapterLessonIds.every((id) => completedAfter.has(id))
        : after && after.completedLessons.length >= totalLessonsCount
    ) {
      triggerFinishModule();
    }

    triggerPerfectTest({ scorePercent, attemptNumber, hadMistake });
    pendingQuestionAwardsRef.current = [];

    setResult({ scorePercent });
    setPhase("result");
  };

  const totalXp = user?.xp ?? 0;

  return (
    <div className="lesson-page">
      <div className="lesson-page__bg" aria-hidden />
      <div className="lesson-page__shell">
        <Header />

        <main className="lesson-page__main">
          <div className="lesson-page__inner">
            <section className="lesson-page__card">
              <header className="lesson-page__head">
                <div className="lesson-page__head-top">
                  <p className="lesson-page__chapter">{lesson.chapter}</p>
                  {phase !== "result" ? (
                    <button
                      type="button"
                      className="lesson-page__abort"
                      onClick={() => setShowAbortModal(true)}
                      aria-label="Покинуть модуль"
                      title="Покинуть модуль"
                    >
                      ×
                    </button>
                  ) : null}
                </div>
                <h1 className="lesson-page__title">{lesson.title}</h1>
                <div className="lesson-page__progress">
                  <div
                    className="lesson-page__progress-track"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    aria-label="Общий прогресс урока"
                  >
                    <span
                      className="lesson-page__progress-fill"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="lesson-page__progress-label">{progressPercent}%</span>
                </div>
              </header>

              {phase === "theory" ? (
                <div className="lesson-page__theory">
                  {currentTheoryPage?.type === "text" ? (
                    <p className="lesson-page__text">{currentTheoryPage.content}</p>
                  ) : currentTheoryPage?.type === "image" ? (
                    <figure className="lesson-page__image-card">
                      <img
                        className="lesson-page__image"
                        src={currentTheoryPage.url}
                        alt={currentTheoryPage.caption}
                      />
                      <figcaption className="lesson-page__caption">
                        {currentTheoryPage.caption || "Иллюстрация к теоретическому материалу"}
                      </figcaption>
                    </figure>
                  ) : (
                    <p className="lesson-page__text">Для этого урока пока не добавлена теория.</p>
                  )}

                  <div className="lesson-page__actions">
                    <button
                      type="button"
                      className="lesson-page__btn lesson-page__btn--ghost"
                      onClick={() => setTheoryIndex((prev) => Math.max(0, prev - 1))}
                      disabled={theoryIndex === 0}
                    >
                      Назад
                    </button>
                    {theoryIndex < lesson.theoryPages.length - 1 ? (
                      <button
                        type="button"
                        className="lesson-page__btn lesson-page__btn--primary"
                        onClick={() => setTheoryIndex((prev) => prev + 1)}
                      >
                        Далее
                      </button>
                    ) : lesson.questions.length > 0 ? (
                      <button
                        type="button"
                        className="lesson-page__btn lesson-page__btn--primary"
                        onClick={handleStartQuiz}
                      >
                        Перейти к тесту
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="lesson-page__btn lesson-page__btn--primary"
                        onClick={() => navigate(MODULES_PATH)}
                      >
                        Завершить
                      </button>
                    )}
                  </div>
                </div>
              ) : null}

              {phase === "quiz" ? (
                <Quiz
                  lesson={lesson}
                  onQuestionResolved={handleQuestionResolved}
                  onComplete={handleQuizComplete}
                  onProgressChange={setQuizIndex}
                />
              ) : null}

              {phase === "result" && result ? (
                <section className="lesson-page__result">
                  <h2 className="lesson-page__result-title">Урок завершен</h2>
                  <p className="lesson-page__result-line">
                    Результат теста: <strong>{result.scorePercent}%</strong>
                  </p>
                  <p className="lesson-page__result-line">
                    XP за текущий сеанс: <strong>{sessionXp}</strong>
                  </p>
                  <p className="lesson-page__result-line">
                    Общий XP: <strong>{totalXp}</strong>
                  </p>
                  <button
                    type="button"
                    className="lesson-page__btn lesson-page__btn--primary lesson-page__finish-btn"
                    onClick={() => navigate(MODULES_PATH)}
                  >
                    Завершить
                  </button>
                </section>
              ) : null}
            </section>
          </div>
        </main>

        <Footer />
      </div>

      {showAbortModal ? (
        <div className="lesson-page__modal-backdrop" role="dialog" aria-modal="true">
          <div className="lesson-page__modal">
            <h2 className="lesson-page__modal-title">Прервать обучение?</h2>
            <p className="lesson-page__modal-text">
              Вы уверены, что хотите прервать обучение? Весь текущий прогресс в этом модуле
              (набранные XP за вопросы) не будет сохранен.
            </p>
            <div className="lesson-page__modal-actions">
              <button
                type="button"
                className="lesson-page__btn lesson-page__btn--ghost"
                onClick={() => setShowAbortModal(false)}
              >
                Остаться
              </button>
              <button
                type="button"
                className="lesson-page__btn lesson-page__btn--primary"
                onClick={() => navigate(MODULES_PATH)}
              >
                Покинуть модуль
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default LessonPage;
