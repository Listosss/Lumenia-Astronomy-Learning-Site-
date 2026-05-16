import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FilterPanel from "../components/FilterPanel";
import LessonCard from "../components/LessonCard";
import { CHAPTERS } from "../data/lessonsData";
import { useAchievements } from "../context/useAchievements";
import api from "../api/axios";
import "./ModulesPage.css";

function CosmicLoader() {
  return (
    <div className="modules-page__loader" role="status" aria-live="polite" aria-label="Загрузка модулей">
      <div className="modules-page__loader-orbit modules-page__loader-orbit--outer">
        <span className="modules-page__loader-planet modules-page__loader-planet--mint" />
      </div>
      <div className="modules-page__loader-orbit modules-page__loader-orbit--inner">
        <span className="modules-page__loader-planet modules-page__loader-planet--violet" />
      </div>
      <span className="modules-page__loader-core" />
      <p className="modules-page__loader-text">Сканируем звездные маршруты...</p>
    </div>
  );
}

function smoothCurvePath(points) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function ChapterSection({
  chapter,
  isOpen,
  isFiltering,
  completedLessons,
  onToggle,
  hasFilters,
  setChapterRef,
}) {
  const wrapRef = useRef(null);
  const itemRefs = useRef([]);
  const [pathGeometry, setPathGeometry] = useState({ width: 100, height: 100, points: [] });

  const setItemRef = (index, element) => {
    itemRefs.current[index] = element;
  };

  const recalcPath = useCallback(() => {
    if (!isOpen || !wrapRef.current) return;

    const wrapRect = wrapRef.current.getBoundingClientRect();
    const points = itemRefs.current
      .map((node) => {
        if (!node) return null;
        const card = node.querySelector(".lesson-card") ?? node;
        const rect = card.getBoundingClientRect();
        return {
          x: rect.left - wrapRect.left + rect.width / 2,
          y: rect.top - wrapRect.top + rect.height / 2,
        };
      })
      .filter(Boolean);

    setPathGeometry({
      width: Math.max(wrapRect.width, 1),
      height: Math.max(wrapRef.current.scrollHeight, 1),
      points,
    });
  }, [isOpen]);

  useEffect(() => {
    const rafId = requestAnimationFrame(recalcPath);
    return () => cancelAnimationFrame(rafId);
  }, [chapter.lessons.length, isOpen, recalcPath]);

  useEffect(() => {
    if (!isOpen || !wrapRef.current) return undefined;
    recalcPath();

    const observer = new ResizeObserver(() => recalcPath());
    observer.observe(wrapRef.current);
    itemRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });
    window.addEventListener("resize", recalcPath);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", recalcPath);
    };
  }, [isOpen, recalcPath]);

  const pathD = smoothCurvePath(pathGeometry.points);
  const completedCount = chapter.lessons.filter((lesson) => completedLessons.has(lesson.id)).length;
  const progressOffset =
    chapter.lessons.length > 0 ? (completedCount / chapter.lessons.length) * 100 : 0;

  return (
    <article
      className={`modules-page__chapter ${isOpen ? "is-open" : ""}`}
      ref={(element) => setChapterRef(chapter.id, element)}
    >
      <button
        type="button"
        className="modules-page__chapter-head"
        onClick={() => onToggle(chapter.id)}
        aria-expanded={isOpen}
      >
        <span className="modules-page__chapter-title">{chapter.title}</span>
        <span className="modules-page__chapter-subtitle">{chapter.subtitle}</span>
      </button>

      <div className="modules-page__chapter-content">
        <div
          className={`modules-page__path-wrap ${isFiltering ? "is-filtering" : ""}`}
          ref={wrapRef}
        >
          {pathGeometry.points.length > 1 ? (
            <svg
              className="modules-page__path-svg"
              viewBox={`0 0 ${pathGeometry.width} ${pathGeometry.height}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <linearGradient id={`chapter-gradient-${chapter.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#73F0D7" stopOpacity="0.95" />
                  <stop offset={`${progressOffset}%`} stopColor="#73F0D7" stopOpacity="0.88" />
                  <stop
                    offset={`${Math.min(progressOffset + 14, 100)}%`}
                    stopColor="#73F0D7"
                    stopOpacity="0.36"
                  />
                  <stop offset="100%" stopColor="#73F0D7" stopOpacity="0.14" />
                </linearGradient>
              </defs>

              <path
                d={pathD}
                fill="none"
                stroke={`url(#chapter-gradient-${chapter.id})`}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {pathGeometry.points.map((point, index) => (
                <circle
                  key={`${chapter.id}-node-${index}`}
                  cx={point.x}
                  cy={point.y}
                  r="6"
                  fill="#73F0D7"
                  fillOpacity={index < completedCount ? "0.95" : "0.4"}
                />
              ))}
            </svg>
          ) : null}

          <ul className="modules-page__path">
            {chapter.lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                ref={(element) => setItemRef(index, element)}
                className={`modules-page__path-item ${index % 2 === 0 ? "is-left" : "is-right"}`}
              >
                <LessonCard
                  lesson={lesson}
                  tagClassIndex={index}
                  completed={completedLessons.has(lesson.id)}
                  remainingXp={lesson.remainingXp}
                  isXpCompleted={lesson.isXpCompleted}
                  className={
                    hasFilters
                      ? lesson.isMatch
                        ? "is-highlighted"
                        : "is-muted"
                      : ""
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

const ModulesPage = () => {
  const { user } = useAchievements();
  const [chapters, setChapters] = useState([]);
  const [loadingChapters, setLoadingChapters] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [expandedChapters, setExpandedChapters] = useState([]);
  const chapterRefs = useRef({});

  const setChapterRef = useCallback((id, element) => {
    if (!element) {
      delete chapterRefs.current[id];
      return;
    }
    chapterRefs.current[id] = element;
  }, []);

  useEffect(() => {
    let active = true;
    const loadChapters = async () => {
      try {
        const response = await api.get("/chapters");
        const mapped = (response.data ?? []).map((chapter) => ({
          id: chapter.id,
          title: chapter.title,
          subtitle: chapter.description || "Обучающий блок",
          lessons: (chapter.lessons ?? []).map((lesson) => ({
            id: lesson.id,
            chapterId: chapter.id,
            chapter: chapter.title,
            title: lesson.title,
            lead: lesson.subtitle || lesson.description,
            description: lesson.description,
            difficulty: lesson.difficulty,
            duration: lesson.duration || "20 мин",
            tags: Array.isArray(lesson.tags) ? lesson.tags : [],
            imageUrl:
              lesson.imageUrl ||
              "https://upload.wikimedia.org/wikipedia/commons/3/3f/HST-SM4.jpeg",
            quizImageUrl: lesson.quizImageUrl || lesson.imageUrl,
            baseXP: lesson.baseXP ?? 50,
            theoryPages: Array.isArray(lesson.theory) ? lesson.theory : [],
            questions: Array.isArray(lesson.questions) ? lesson.questions : [],
          })),
        }));
        if (active) {
          setChapters(mapped);
        }
      } catch {
        if (active) {
          // Keep fallback local chapters only when API is unavailable.
          setChapters(CHAPTERS);
        }
      } finally {
        if (active) setLoadingChapters(false);
      }
    };
    loadChapters();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentChapterId = useMemo(() => {
    if (!user) return chapters[0]?.id ?? "";
    const completed = new Set(user.completedLessons ?? []);
    const chapterWithPending = chapters.find((chapter) =>
      chapter.lessons.some((lesson) => !completed.has(lesson.id))
    );
    return chapterWithPending?.id ?? chapters[chapters.length - 1]?.id ?? "";
  }, [chapters, user]);

  const query = searchQuery.trim().toLowerCase();
  const hasFilters = Boolean(query || selectedDifficulty || selectedTags.length > 0);
  const completedLessons = useMemo(() => new Set(user?.completedLessons ?? []), [user]);
  const awardedTheoryLessons = useMemo(
    () => new Set(user?.awardedTheoryLessons ?? []),
    [user]
  );
  const awardedQuestions = useMemo(() => new Set(user?.awardedQuestions ?? []), [user]);

  const allLessons = useMemo(() => chapters.flatMap((chapter) => chapter.lessons), [chapters]);
  const allTags = useMemo(() => {
    const set = new Set();
    allLessons.forEach((lesson) => {
      lesson.tags.forEach((tag) => set.add(tag));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
  }, [allLessons]);
  const availableTagsToAdd = useMemo(
    () => allTags.filter((tag) => !selectedTags.includes(tag)),
    [allTags, selectedTags]
  );

  const chapterResults = useMemo(
    () =>
      chapters.map((chapter) => {
        const lessons = chapter.lessons.map((lesson) => {
          const haystack = `${lesson.title} ${lesson.description}`.toLowerCase();
          const isSearchMatch = !query || haystack.includes(query);
          const isDifficultyMatch =
            !selectedDifficulty || lesson.difficulty === selectedDifficulty;
          const isTagsMatch = selectedTags.every((tag) => lesson.tags.includes(tag));
          const isMatch = isSearchMatch && isDifficultyMatch && isTagsMatch;
          const remainingTheoryXp = awardedTheoryLessons.has(lesson.id) ? 0 : lesson.baseXP;
          const remainingQuestionsXp = lesson.questions.reduce((sum, question) => {
            const rewardId = `${lesson.id}:${question.id}`;
            return sum + (awardedQuestions.has(rewardId) ? 0 : question.xp);
          }, 0);
          const remainingXp = remainingTheoryXp + remainingQuestionsXp;
          return { ...lesson, isMatch, remainingXp, isXpCompleted: remainingXp === 0 };
        });
        return {
          ...chapter,
          lessons,
          matchCount: lessons.filter((lesson) => lesson.isMatch).length,
        };
      }),
    [chapters, query, selectedDifficulty, selectedTags, awardedTheoryLessons, awardedQuestions]
  );

  const hasMatches = useMemo(
    () => chapterResults.some((chapter) => chapter.matchCount > 0),
    [chapterResults]
  );

  useEffect(() => {
    let rafId = null;
    if (hasFilters) {
      const nextExpanded = chapterResults
        .filter((chapter) => chapter.matchCount > 0)
        .map((chapter) => chapter.id);
      rafId = requestAnimationFrame(() => setExpandedChapters(nextExpanded));
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }
    if (currentChapterId) {
      rafId = requestAnimationFrame(() => setExpandedChapters([currentChapterId]));
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [chapterResults, currentChapterId, hasFilters]);

  const toggleChapter = (id) => {
    const node = chapterRefs.current[id];
    const targetTop = node ? window.scrollY + node.getBoundingClientRect().top : null;

    setExpandedChapters((prev) => {
      if (hasFilters) {
        return prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return prev.includes(id) ? prev : [id];
    });

    if (targetTop == null) return;
    requestAnimationFrame(() => {
      window.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    });
  };

  const parallaxY = (factor) => (reduceMotion ? 0 : scrollY * factor);

  return (
    <div className="modules-page">
      <div className="modules-page__parallax" aria-hidden>
        <div
          className="modules-page__parallax-layer modules-page__parallax-layer--deep"
          style={{ transform: `translate3d(0, ${parallaxY(0.035)}px, 0)` }}
        />
        <div
          className="modules-page__parallax-layer modules-page__parallax-layer--nebula"
          style={{ transform: `translate3d(0, ${parallaxY(0.09)}px, 0)` }}
        />
        <div
          className="modules-page__parallax-layer modules-page__parallax-layer--stars"
          style={{ transform: `translate3d(0, ${parallaxY(0.16)}px, 0)` }}
        />
        <div
          className="modules-page__parallax-layer modules-page__parallax-layer--dust"
          style={{ transform: `translate3d(0, ${parallaxY(0.22)}px, 0)` }}
        />
      </div>

      <div className="modules-page__shell">
        <Header />

        <div className="modules-page__main">
          <div className="modules-page__inner">
          <header className="modules-page__header">
            <h1 className="modules-page__title">Звездная карта модулей</h1>
            <p className="modules-page__lead">
              Проложите маршрут по главам и проходите уроки по космической траектории.
            </p>
            {loadingChapters ? <p className="modules-page__lead">Загрузка структуры глав...</p> : null}
          </header>

          {loadingChapters ? (
            <CosmicLoader />
          ) : (
            <>
              <FilterPanel
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedDifficulty={selectedDifficulty}
                onDifficultyChange={setSelectedDifficulty}
                selectedTags={selectedTags}
                onTagRemove={(tag) =>
                  setSelectedTags((prev) => prev.filter((currentTag) => currentTag !== tag))
                }
                onTagAdd={(tag) => {
                  if (!tag || selectedTags.includes(tag)) return;
                  setSelectedTags((prev) => [...prev, tag]);
                }}
                availableTagsToAdd={availableTagsToAdd}
                onReset={() => {
                  setSearchQuery("");
                  setSelectedDifficulty("");
                  setSelectedTags([]);
                }}
              />

              <section className="modules-page__chapters" aria-label="Главы обучения">
                {chapterResults.map((chapter) => {
                  const isOpen = expandedChapters.includes(chapter.id);
                  return (
                    <ChapterSection
                      key={chapter.id}
                      chapter={chapter}
                      isOpen={isOpen}
                      isFiltering={hasFilters}
                      completedLessons={completedLessons}
                      onToggle={toggleChapter}
                      hasFilters={hasFilters}
                      setChapterRef={setChapterRef}
                    />
                  );
                })}
              </section>

              {hasFilters && !hasMatches ? (
                <p className="modules-page__empty" role="status">
                  В этой части галактики таких данных нет. Попробуйте другой запрос.
                </p>
              ) : null}
            </>
          )}
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default ModulesPage;
