import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../context/useAuth";
import {
  addChapter,
  addGlossaryTerm,
  addLesson,
  deleteChapter,
  deleteGlossaryTerm,
  deleteLesson,
  deleteUserById,
  getAdminStats,
  getChapters,
  getGlossaryTerms,
  getUsers,
  reorderChapter,
  updateChapter,
  updateGlossaryTerm,
  updateLesson,
  updateUserRole,
} from "../services/adminService";
import "./AdminDashboard.css";

const TABS = [
  { id: "users", label: "Пользователи" },
  { id: "content", label: "Контент" },
  { id: "glossary", label: "Глоссарий" },
  { id: "stats", label: "Статистика" },
];

function ConfirmModal({ open, title, text, onCancel, onConfirm }) {
  if (!open) return null;
  return (
    <div className="admin__modal-backdrop" role="dialog" aria-modal="true">
      <div className="admin__modal">
        <h3 className="admin__modal-title">{title}</h3>
        <p className="admin__modal-text">{text}</p>
        <div className="admin__modal-actions">
          <button type="button" className="admin__btn admin__btn--ghost" onClick={onCancel}>
            Отмена
          </button>
          <button type="button" className="admin__btn admin__btn--danger" onClick={onConfirm}>
            Удалить
          </button>
        </div>
      </div>
    </div>
  );
}

function emptyLessonDraft() {
  return {
    title: "",
    lead: "",
    description: "",
    difficulty: "Легкий",
    duration: "20 мин",
    tags: [],
    imageUrl: "",
    quizImageUrl: "",
    baseXP: 50,
    theoryPages: [],
    questions: [],
  };
}

function AdminDashboard() {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [selectedChapterId, setSelectedChapterId] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [lessonDraft, setLessonDraft] = useState(emptyLessonDraft());
  const [isTheoryOpen, setIsTheoryOpen] = useState(true);
  const [isQuestionsOpen, setIsQuestionsOpen] = useState(true);
  const [glossary, setGlossary] = useState([]);
  const [glossarySearch, setGlossarySearch] = useState("");
  const [glossaryForm, setGlossaryForm] = useState({
    term: "",
    short_description: "",
    description: "",
    image: "",
  });
  const [editingGlossaryId, setEditingGlossaryId] = useState("");
  const [lessonSaveState, setLessonSaveState] = useState({ status: "idle", message: "" });
  const [stats, setStats] = useState(null);
  const [deleteState, setDeleteState] = useState({ open: false, action: null });
  const { user, isAuthenticated } = useAuth();

  const isAuth = isAuthenticated && Boolean(user);
  const isAdmin = isAuth && user.role === "admin";

  const selectedChapter = useMemo(
    () => chapters.find((chapter) => chapter.id === selectedChapterId) ?? null,
    [chapters, selectedChapterId]
  );
  const effectiveSelectedLessonId = useMemo(() => {
    if (!selectedChapter?.lessons?.length) return "";
    return selectedChapter.lessons.some((lesson) => lesson.id === selectedLessonId)
      ? selectedLessonId
      : selectedChapter.lessons[0].id;
  }, [selectedChapter, selectedLessonId]);
  const selectedLesson = useMemo(
    () => selectedChapter?.lessons?.find((lesson) => lesson.id === effectiveSelectedLessonId) ?? null,
    [selectedChapter, effectiveSelectedLessonId]
  );

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([getUsers(), getChapters(), getGlossaryTerms(), getAdminStats()]).then(
      ([usersData, chaptersData, glossaryData, statsData]) => {
        setUsers(usersData);
        setChapters(chaptersData);
        setGlossary(glossaryData);
        setStats(statsData);
        if (chaptersData.length > 0) {
          setSelectedChapterId((prev) => prev || chaptersData[0].id);
        }
      }
    );
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let rafId;
    if (!selectedLesson) {
      rafId = requestAnimationFrame(() => {
        setLessonDraft(emptyLessonDraft());
      });
      return;
    }
    rafId = requestAnimationFrame(() => {
      setLessonDraft({
        ...selectedLesson,
        tags: [...(selectedLesson.tags ?? [])],
        theoryPages: [...(selectedLesson.theoryPages ?? [])],
        questions: [...(selectedLesson.questions ?? [])],
      });
    });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isAdmin, selectedLesson]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setLessonSaveState({ status: "idle", message: "" });
      setIsTheoryOpen(true);
      setIsQuestionsOpen(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedChapterId, effectiveSelectedLessonId]);

  async function refreshStats() {
    setStats(await getAdminStats());
  }

  async function refreshUsers() {
    setUsers(await getUsers());
    refreshStats();
  }

  async function refreshChapters() {
    const data = await getChapters();
    setChapters(data);
    if (!data.find((chapter) => chapter.id === selectedChapterId)) {
      setSelectedChapterId(data[0]?.id ?? "");
      setSelectedLessonId("");
    }
    refreshStats();
  }

  async function refreshGlossary() {
    setGlossary(await getGlossaryTerms(glossarySearch));
    refreshStats();
  }

  function resetGlossaryForm() {
    setGlossaryForm({ term: "", short_description: "", description: "", image: "" });
    setEditingGlossaryId("");
  }

  function startGlossaryEdit(item) {
    setEditingGlossaryId(item.id);
    setGlossaryForm({
      term: item.term ?? "",
      short_description: item.short_description ?? "",
      description: item.description ?? "",
      image: item.image ?? "",
    });
  }

  async function handleGlossarySubmit() {
    if (!glossaryForm.term || !glossaryForm.description) return;
    if (editingGlossaryId) {
      await updateGlossaryTerm(editingGlossaryId, glossaryForm);
    } else {
      await addGlossaryTerm(glossaryForm);
    }
    resetGlossaryForm();
    refreshGlossary();
  }

  async function handleRoleToggle(item) {
    const nextRole = item.role === "admin" ? "user" : "admin";
    await updateUserRole(item.id, nextRole);
    refreshUsers();
  }

  async function handleDeleteConfirmed() {
    if (!deleteState.action) return;
    await deleteState.action();
    setDeleteState({ open: false, action: null });
  }

  async function saveLessonDraft() {
    if (!selectedChapterId || !selectedLessonId) return;
    setLessonSaveState({ status: "saving", message: "Сохраняем изменения..." });
    try {
      await updateLesson(selectedChapterId, selectedLessonId, lessonDraft);
      await refreshChapters();
      setLessonSaveState({ status: "success", message: "Изменения урока сохранены" });
    } catch {
      setLessonSaveState({ status: "error", message: "Не удалось сохранить урок. Повторите попытку." });
    }
  }

  if (!isAuth) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/404" replace />;

  return (
    <div className="admin-page">
      <Header />
      <main className="admin">
        <aside className="admin__sidebar">
          <h1 className="admin__title">Admin Console</h1>
          <p className="admin__sidebar-note">
            Управляйте пользователями, учебным контентом и глоссарием из единого центра.
          </p>
          <nav className="admin__nav" aria-label="Разделы админ-панели">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin__nav-btn ${tab === item.id ? "is-active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="admin__content">
          {tab === "users" ? (
            <section className="admin__panel">
              <h2 className="admin__panel-title">Управление пользователями</h2>
              <p className="admin__panel-note">
                Меняйте роли и удаляйте аккаунты. Изменение роли применяется сразу.
              </p>
              <div className="admin__table-wrap">
                <table className="admin__table">
                  <thead>
                    <tr>
                      <th>Имя</th>
                      <th>Email</th>
                      <th>Роль</th>
                      <th>XP</th>
                      <th>Уровень</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>{item.role}</td>
                        <td>{item.experience}</td>
                        <td>{item.level}</td>
                        <td className="admin__actions-cell">
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={() => handleRoleToggle(item)}
                          >
                            Изменить роль
                          </button>
                          <button
                            type="button"
                            className="admin__btn admin__btn--danger"
                            onClick={() =>
                              setDeleteState({
                                open: true,
                                action: async () => {
                                  await deleteUserById(item.id);
                                  await refreshUsers();
                                },
                              })
                            }
                          >
                            Удалить аккаунт
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {tab === "content" ? (
            <section className="admin__panel">
              <div className="admin__panel-head">
                <h2 className="admin__panel-title">Образовательные модули</h2>
                <button
                  type="button"
                  className="admin__btn"
                  onClick={async () => {
                    await addChapter();
                    refreshChapters();
                  }}
                >
                  Добавить главу
                </button>
              </div>
              <p className="admin__panel-note">
                Слева — главы и порядок, справа — уроки выбранной главы, ниже — редактор структуры.
              </p>
              <div className="admin__selection-bar">
                <label className="admin__selection-label">
                  Активная глава:
                  <select
                    className="admin__input admin__selection-select"
                    value={selectedChapterId}
                    onChange={(e) => setSelectedChapterId(e.target.value)}
                  >
                    {chapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.title}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="admin__selection-hint">
                  Сначала выберите главу, затем урок справа и редактируйте его ниже.
                </span>
              </div>

              <div className="admin__grid">
                <div className="admin__card">
                  <h3 className="admin__sub-title">1) Главы</h3>
                  <ul className="admin__list">
                    {chapters.map((chapter) => (
                      <li
                        key={chapter.id}
                        className={`admin__list-item ${selectedChapterId === chapter.id ? "is-active" : ""}`}
                      >
                        <button
                          type="button"
                          className="admin__list-select"
                          onClick={() => setSelectedChapterId(chapter.id)}
                        >
                          {chapter.title}
                        </button>
                        <div className="admin__inline-controls">
                          <input
                            className="admin__input"
                            value={chapter.title}
                            onChange={(e) =>
                              setChapters((prev) =>
                                prev.map((item) =>
                                  item.id === chapter.id ? { ...item, title: e.target.value } : item
                                )
                              )
                            }
                          />
                          <input
                            className="admin__input admin__input--small"
                            type="number"
                            defaultValue={chapter.orderIndex ?? 0}
                            onBlur={async (e) => {
                              await reorderChapter(chapter.id, Number(e.target.value));
                              refreshChapters();
                            }}
                          />
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={async () => {
                              await updateChapter(chapter.id, { title: chapter.title });
                              refreshChapters();
                            }}
                          >
                            Сохранить
                          </button>
                          <button
                            type="button"
                            className="admin__btn admin__btn--danger"
                            onClick={() =>
                              setDeleteState({
                                open: true,
                                action: async () => {
                                  await deleteChapter(chapter.id);
                                  await refreshChapters();
                                },
                              })
                            }
                          >
                            Удалить
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="admin__card">
                  <div className="admin__panel-head">
                    <h3 className="admin__sub-title">2) Уроки главы</h3>
                    <button
                      type="button"
                      className="admin__btn"
                      disabled={!selectedChapterId}
                      onClick={async () => {
                        await addLesson(selectedChapterId);
                        refreshChapters();
                      }}
                    >
                      Добавить урок
                    </button>
                  </div>
                  <p className="admin__card-note">
                    Текущая глава: <strong>{selectedChapter?.title ?? "—"}</strong>
                  </p>
                  <ul className="admin__list">
                    {(selectedChapter?.lessons ?? []).map((lesson) => (
                      <li key={lesson.id} className="admin__list-item">
                        <button
                          type="button"
                          className={`admin__list-select ${
                            effectiveSelectedLessonId === lesson.id ? "is-active" : ""
                          }`}
                          onClick={() => setSelectedLessonId(lesson.id)}
                        >
                          {lesson.title}
                        </button>
                        <button
                          type="button"
                          className="admin__btn admin__btn--danger admin__btn--compact"
                          onClick={() =>
                            setDeleteState({
                              open: true,
                              action: async () => {
                                await deleteLesson(selectedChapterId, lesson.id);
                                await refreshChapters();
                              },
                            })
                          }
                        >
                          Удалить
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {selectedLesson ? (
                <div className="admin__card admin__card--editor">
                  <h3 className="admin__sub-title">3) Редактор урока: {selectedLesson.title}</h3>
                  <div className="admin__form-grid">
                    <input
                      className="admin__input"
                      value={lessonDraft.title}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="Название урока"
                    />
                    <input
                      className="admin__input"
                      value={lessonDraft.duration}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, duration: e.target.value }))}
                      placeholder="Длительность"
                    />
                    <select
                      className="admin__input"
                      value={lessonDraft.difficulty}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, difficulty: e.target.value }))}
                    >
                      <option>Легкий</option>
                      <option>Средний</option>
                      <option>Сложный</option>
                    </select>
                    <input
                      className="admin__input"
                      type="number"
                      value={lessonDraft.baseXP}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, baseXP: Number(e.target.value) || 0 }))}
                      placeholder="XP за теорию"
                    />
                    <input
                      className="admin__input"
                      value={lessonDraft.lead}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, lead: e.target.value }))}
                      placeholder="Краткое описание"
                    />
                    <input
                      className="admin__input"
                      value={lessonDraft.tags.join(", ")}
                      onChange={(e) =>
                        setLessonDraft((prev) => ({
                          ...prev,
                          tags: e.target.value
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean),
                        }))
                      }
                      placeholder="Теги через запятую"
                    />
                    <textarea
                      className="admin__input admin__input--full"
                      value={lessonDraft.description}
                      onChange={(e) => setLessonDraft((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Полное описание"
                    />
                  </div>

                  <div className={`admin__section admin__section--theory ${isTheoryOpen ? "is-open" : ""}`}>
                    <button
                      type="button"
                      className="admin__section-toggle"
                      onClick={() => setIsTheoryOpen((prev) => !prev)}
                      aria-expanded={isTheoryOpen}
                    >
                      <h4 className="admin__mini-title">Конструктор теории</h4>
                      <span className="admin__section-toggle-icon" aria-hidden>
                        {isTheoryOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isTheoryOpen ? (
                      <div className="admin__section-content">
                        <div className="admin__inline-controls admin__section-actions">
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={() =>
                              setLessonDraft((prev) => ({
                                ...prev,
                                theoryPages: [...prev.theoryPages, { type: "text", content: "" }],
                              }))
                            }
                          >
                            + Текст
                          </button>
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={() =>
                              setLessonDraft((prev) => ({
                                ...prev,
                                theoryPages: [...prev.theoryPages, { type: "image", url: "", caption: "" }],
                              }))
                            }
                          >
                            + Изображение
                          </button>
                        </div>
                        {lessonDraft.theoryPages.map((page, index) => (
                          <div key={`${page.type}-${index}`} className="admin__editor-row">
                            <select
                              className="admin__input admin__input--small"
                              value={page.type}
                              onChange={(e) =>
                                setLessonDraft((prev) => {
                                  const next = [...prev.theoryPages];
                                  next[index] = e.target.value === "image"
                                    ? { type: "image", url: "", caption: "" }
                                    : { type: "text", content: "" };
                                  return { ...prev, theoryPages: next };
                                })
                              }
                            >
                              <option value="text">text</option>
                              <option value="image">image</option>
                            </select>
                            {page.type === "text" ? (
                              <textarea
                                className="admin__input"
                                value={page.content ?? ""}
                                onChange={(e) =>
                                  setLessonDraft((prev) => {
                                    const next = [...prev.theoryPages];
                                    next[index] = { ...next[index], content: e.target.value };
                                    return { ...prev, theoryPages: next };
                                  })
                                }
                                placeholder="Текст теории"
                              />
                            ) : (
                              <div className="admin__form-grid admin__form-grid--row">
                                <input
                                  className="admin__input"
                                  value={page.url ?? ""}
                                  onChange={(e) =>
                                    setLessonDraft((prev) => {
                                      const next = [...prev.theoryPages];
                                      next[index] = { ...next[index], url: e.target.value };
                                      return { ...prev, theoryPages: next };
                                    })
                                  }
                                  placeholder="URL изображения"
                                />
                                <input
                                  className="admin__input"
                                  value={page.caption ?? ""}
                                  onChange={(e) =>
                                    setLessonDraft((prev) => {
                                      const next = [...prev.theoryPages];
                                      next[index] = { ...next[index], caption: e.target.value };
                                      return { ...prev, theoryPages: next };
                                    })
                                  }
                                  placeholder="Подпись"
                                />
                              </div>
                            )}
                            <div className="admin__inline-controls">
                              <button
                                type="button"
                                className="admin__btn admin__btn--ghost"
                                disabled={index === 0}
                                onClick={() =>
                                  setLessonDraft((prev) => {
                                    const next = [...prev.theoryPages];
                                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                                    return { ...prev, theoryPages: next };
                                  })
                                }
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="admin__btn admin__btn--ghost"
                                disabled={index === lessonDraft.theoryPages.length - 1}
                                onClick={() =>
                                  setLessonDraft((prev) => {
                                    const next = [...prev.theoryPages];
                                    [next[index + 1], next[index]] = [next[index], next[index + 1]];
                                    return { ...prev, theoryPages: next };
                                  })
                                }
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="admin__btn admin__btn--danger"
                                onClick={() =>
                                  setLessonDraft((prev) => ({
                                    ...prev,
                                    theoryPages: prev.theoryPages.filter((_, i) => i !== index),
                                  }))
                                }
                              >
                                Удалить
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className={`admin__section admin__section--questions ${isQuestionsOpen ? "is-open" : ""}`}>
                    <button
                      type="button"
                      className="admin__section-toggle"
                      onClick={() => setIsQuestionsOpen((prev) => !prev)}
                      aria-expanded={isQuestionsOpen}
                    >
                      <h4 className="admin__mini-title">Управление тестами</h4>
                      <span className="admin__section-toggle-icon" aria-hidden>
                        {isQuestionsOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isQuestionsOpen ? (
                      <div className="admin__section-content">
                        <div className="admin__inline-controls admin__section-actions">
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={() =>
                              setLessonDraft((prev) => ({
                                ...prev,
                                questions: [
                                  ...prev.questions,
                                  { id: `q_${Date.now()}`, text: "", options: ["", "", "", ""], correct: 0, xp: 50 },
                                ],
                              }))
                            }
                          >
                            + Вопрос
                          </button>
                        </div>
                        {lessonDraft.questions.map((question, index) => (
                          <div key={question.id} className="admin__question-card">
                            <input
                              className="admin__input"
                              value={question.text}
                              onChange={(e) =>
                                setLessonDraft((prev) => {
                                  const next = [...prev.questions];
                                  next[index] = { ...next[index], text: e.target.value };
                                  return { ...prev, questions: next };
                                })
                              }
                              placeholder="Текст вопроса"
                            />
                            <div className="admin__form-grid">
                              {question.options.map((option, optionIdx) => (
                                <input
                                  key={`${question.id}-option-${optionIdx}`}
                                  className="admin__input"
                                  value={option}
                                  onChange={(e) =>
                                    setLessonDraft((prev) => {
                                      const next = [...prev.questions];
                                      const options = [...next[index].options];
                                      options[optionIdx] = e.target.value;
                                      next[index] = { ...next[index], options };
                                      return { ...prev, questions: next };
                                    })
                                  }
                                  placeholder={`Вариант ${optionIdx + 1}`}
                                />
                              ))}
                            </div>
                            <div className="admin__inline-controls">
                              <label className="admin__label-inline">
                                Верный индекс
                                <input
                                  className="admin__input admin__input--small"
                                  type="number"
                                  min={0}
                                  max={3}
                                  value={question.correct}
                                  onChange={(e) =>
                                    setLessonDraft((prev) => {
                                      const next = [...prev.questions];
                                      next[index] = { ...next[index], correct: Number(e.target.value) || 0 };
                                      return { ...prev, questions: next };
                                    })
                                  }
                                />
                              </label>
                              <label className="admin__label-inline">
                                XP
                                <input
                                  className="admin__input admin__input--small"
                                  type="number"
                                  value={question.xp}
                                  onChange={(e) =>
                                    setLessonDraft((prev) => {
                                      const next = [...prev.questions];
                                      next[index] = { ...next[index], xp: Number(e.target.value) || 0 };
                                      return { ...prev, questions: next };
                                    })
                                  }
                                />
                              </label>
                              <button
                                type="button"
                                className="admin__btn admin__btn--danger"
                                onClick={() =>
                                  setLessonDraft((prev) => ({
                                    ...prev,
                                    questions: prev.questions.filter((_, i) => i !== index),
                                  }))
                                }
                              >
                                Удалить
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className="admin__btn admin__btn--save-lesson"
                    disabled={lessonSaveState.status === "saving"}
                    onClick={saveLessonDraft}
                  >
                    {lessonSaveState.status === "saving" ? "Сохранение..." : "Сохранить урок"}
                  </button>
                  {lessonSaveState.status !== "idle" ? (
                    <p
                      className={`admin__status admin__status--${lessonSaveState.status}`}
                      role="status"
                      aria-live="polite"
                    >
                      {lessonSaveState.message}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}

          {tab === "glossary" ? (
            <section className="admin__panel">
              <div className="admin__panel-head">
                <h2 className="admin__panel-title">Глоссарий</h2>
                <input
                  className="admin__input admin__input--search"
                  placeholder="Поиск по терминам"
                  value={glossarySearch}
                  onChange={async (e) => {
                    const next = e.target.value;
                    setGlossarySearch(next);
                    setGlossary(await getGlossaryTerms(next));
                  }}
                />
              </div>
              <p className="admin__panel-note">
                Используйте поиск для фильтрации терминов. Добавление и удаление сохраняются в мок-хранилище.
              </p>

              <div className="admin__grid">
                <div className="admin__card">
                  <h3 className="admin__sub-title">Список терминов</h3>
                  <ul className="admin__list">
                    {glossary.map((item) => (
                      <li key={item.id} className="admin__list-item">
                        <span className="admin__list-label">{item.term}</span>
                        <div className="admin__inline-controls">
                          <button
                            type="button"
                            className="admin__btn admin__btn--ghost"
                            onClick={() => startGlossaryEdit(item)}
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            className="admin__btn admin__btn--danger"
                            onClick={() =>
                              setDeleteState({
                                open: true,
                                action: async () => {
                                  await deleteGlossaryTerm(item.id);
                                  await refreshGlossary();
                                },
                              })
                            }
                          >
                            Удалить
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="admin__card">
                  <h3 className="admin__sub-title">
                    {editingGlossaryId ? "Редактировать термин" : "Добавить термин"}
                  </h3>
                  <div className="admin__form-grid">
                    <input
                      className="admin__input"
                      placeholder="Термин"
                      value={glossaryForm.term}
                      onChange={(e) => setGlossaryForm((prev) => ({ ...prev, term: e.target.value }))}
                    />
                    <input
                      className="admin__input"
                      placeholder="Краткое описание"
                      value={glossaryForm.short_description}
                      onChange={(e) =>
                        setGlossaryForm((prev) => ({ ...prev, short_description: e.target.value }))
                      }
                    />
                    <textarea
                      className="admin__input admin__input--full"
                      placeholder="Описание"
                      value={glossaryForm.description}
                      onChange={(e) =>
                        setGlossaryForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                    />
                    <input
                      className="admin__input admin__input--image"
                      placeholder="URL изображения"
                      value={glossaryForm.image}
                      onChange={(e) => setGlossaryForm((prev) => ({ ...prev, image: e.target.value }))}
                    />
                  </div>
                  <div className="admin__form-actions">
                    <button
                      type="button"
                      className="admin__btn"
                      onClick={handleGlossarySubmit}
                    >
                      {editingGlossaryId ? "Сохранить изменения" : "Добавить"}
                    </button>
                    {editingGlossaryId ? (
                      <button
                        type="button"
                        className="admin__btn admin__btn--ghost"
                        onClick={resetGlossaryForm}
                      >
                        Отменить редактирование
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {tab === "stats" ? (
            <section className="admin__panel">
              <h2 className="admin__panel-title">Статистика</h2>
              <p className="admin__panel-note">
                Сводка рассчитывается из текущих данных localStorage и обновляется после изменений.
              </p>
              {stats ? (
                <div className="admin__stats">
                  <div className="admin__stat-card">
                    <span>Пользователи</span>
                    <strong>{stats.usersCount}</strong>
                  </div>
                  <div className="admin__stat-card">
                    <span>Админы</span>
                    <strong>{stats.adminsCount}</strong>
                  </div>
                  <div className="admin__stat-card">
                    <span>Главы</span>
                    <strong>{stats.chaptersCount}</strong>
                  </div>
                  <div className="admin__stat-card">
                    <span>Уроки</span>
                    <strong>{stats.lessonsCount}</strong>
                  </div>
                  <div className="admin__stat-card">
                    <span>Термины</span>
                    <strong>{stats.glossaryCount}</strong>
                  </div>
                  <div className="admin__stat-card">
                    <span>Средний XP</span>
                    <strong>{stats.averageXp}</strong>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}
        </section>
      </main>
      <Footer />

      <ConfirmModal
        open={deleteState.open}
        title="Подтвердите удаление"
        text="Действие необратимо. Вы уверены?"
        onCancel={() => setDeleteState({ open: false, action: null })}
        onConfirm={handleDeleteConfirmed}
      />
    </div>
  );
}

export default AdminDashboard;
