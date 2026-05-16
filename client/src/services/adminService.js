import api from "../api/axios";

function mapLesson(lesson, chapterTitle) {
  return {
    id: lesson.id,
    chapterId: lesson.chapterId,
    chapter: chapterTitle,
    title: lesson.title,
    lead: lesson.subtitle || lesson.description,
    description: lesson.description,
    difficulty: lesson.difficulty,
    duration: lesson.duration || "20 мин",
    tags: Array.isArray(lesson.tags) ? lesson.tags : [],
    imageUrl: lesson.imageUrl || "",
    quizImageUrl: lesson.quizImageUrl || "",
    baseXP: lesson.baseXP ?? 50,
    theoryPages: Array.isArray(lesson.theory) ? lesson.theory : [],
    questions: Array.isArray(lesson.questions) ? lesson.questions : [],
    orderIndex: lesson.orderIndex ?? 0,
  };
}

export async function getUsers() {
  const { data } = await api.get("/users");
  return data.map((item) => ({
    id: item.id,
    name: item.username,
    email: item.email,
    role: item.role,
    experience: item.xp,
    level: item.level,
  }));
}

export async function updateUserRole(userId, role) {
  const { data } = await api.put(`/users/${userId}/role`, { role });
  return data;
}

export async function deleteUserById(userId) {
  await api.delete(`/users/${userId}`);
}

export async function getChapters() {
  const { data } = await api.get("/chapters");
  return data.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    subtitle: chapter.description || "",
    orderIndex: chapter.orderIndex ?? 0,
    lessons: (chapter.lessons || []).map((lesson) => mapLesson(lesson, chapter.title)),
  }));
}

export async function updateChapter(chapterId, patch) {
  const { data } = await api.put(`/chapters/${chapterId}`, patch);
  return data;
}

export async function reorderChapter(chapterId, newIndex) {
  const chapters = await getChapters();
  const chapter = chapters.find((item) => item.id === chapterId);
  if (!chapter) throw new Error("Глава не найдена");
  await api.put(`/chapters/${chapterId}`, { orderIndex: Number(newIndex) || 0 });
  return getChapters();
}

export async function deleteChapter(chapterId) {
  await api.delete(`/chapters/${chapterId}`);
}

export async function addChapter() {
  const chapters = await getChapters();
  const nextOrder = chapters.length + 1;
  const payload = {
    slug: `chapter-${Date.now()}`,
    title: "Новая глава",
    description: "Описание главы",
    orderIndex: nextOrder,
  };
  const { data } = await api.post("/chapters", payload);
  return data;
}

export async function addLesson(chapterId) {
  const chapters = await getChapters();
  const chapter = chapters.find((item) => item.id === chapterId);
  const nextOrder = (chapter?.lessons?.length || 0) + 1;
  const payload = {
    chapterId,
    slug: `lesson-${Date.now()}`,
    title: "Новый урок",
    subtitle: "Краткий подзаголовок урока",
    description: "Описание урока",
    difficulty: "Легкий",
    duration: "20 мин",
    tags: [],
    imageUrl: "",
    quizImageUrl: "",
    theory: [],
    questions: [],
    baseXP: 50,
    orderIndex: nextOrder,
  };
  const { data } = await api.post("/lessons", payload);
  return data;
}

export async function updateLesson(_chapterId, lessonId, patch) {
  const payload = {
    id: lessonId,
    title: patch.title,
    subtitle: patch.lead,
    description: patch.description,
    difficulty: patch.difficulty,
    duration: patch.duration,
    tags: patch.tags,
    imageUrl: patch.imageUrl,
    quizImageUrl: patch.quizImageUrl,
    theory: patch.theoryPages,
    questions: patch.questions,
    baseXP: patch.baseXP,
    orderIndex: patch.orderIndex ?? 1,
  };
  const { data } = await api.put("/lessons", payload);
  return data;
}

export async function deleteLesson(_chapterId, lessonId) {
  await api.delete(`/lessons/${lessonId}`);
}

export async function getGlossaryTerms(search = "") {
  const { data } = await api.get("/glossary");
  const q = String(search).trim().toLowerCase();
  const mapped = data.map((item) => ({
    id: item.id,
    term: item.term,
    short_description: item.category || "",
    description: item.definition,
    image: item.sourceUrl || "",
  }));
  if (!q) return mapped;
  return mapped.filter((item) => `${item.term} ${item.description}`.toLowerCase().includes(q));
}

export async function addGlossaryTerm(term) {
  const payload = {
    term: term.term,
    definition: term.description,
    category: term.short_description || null,
    sourceUrl: term.image || null,
  };
  await api.post("/glossary", payload);
}

export async function updateGlossaryTerm(termId, patch) {
  const payload = {};
  if (patch.term != null) payload.term = patch.term;
  if (patch.description != null) payload.definition = patch.description;
  if (patch.short_description != null) payload.category = patch.short_description;
  if (patch.image != null) payload.sourceUrl = patch.image;
  await api.put(`/glossary/${termId}`, payload);
}

export async function deleteGlossaryTerm(termId) {
  await api.delete(`/glossary/${termId}`);
}

export async function getAdminStats() {
  const { data } = await api.get("/stats");
  return data;
}
