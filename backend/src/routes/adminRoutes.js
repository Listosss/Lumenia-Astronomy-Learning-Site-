const express = require("express");
const { randomUUID } = require("crypto");
const prisma = require("../lib/prisma");
const { verifyToken, checkAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(verifyToken, checkAdmin);

function cleanLessonPayload(payload) {
  const allowedFields = [
    "title",
    "subtitle",
    "description",
    "difficulty",
    "duration",
    "tags",
    "imageUrl",
    "quizImageUrl",
    "theory",
    "baseXP",
    "orderIndex",
    "isPublished",
  ];

  return allowedFields.reduce((data, field) => {
    if (payload[field] !== undefined) data[field] = payload[field];
    return data;
  }, {});
}

async function syncLessonQuestions(tx, lessonId, questions) {
  if (!Array.isArray(questions)) return;

  const existingQuestions = await tx.question.findMany({
    where: { lessonId },
    select: { id: true },
  });
  const existingIds = new Set(existingQuestions.map((question) => question.id));

  const normalizedQuestions = questions.map((question, index) => {
    const existingId = typeof question.id === "string" && existingIds.has(question.id) ? question.id : null;
    return {
      id: existingId || `${lessonId}-admin-q${index + 1}-${randomUUID()}`,
      text: String(question.text || "").trim() || `Вопрос ${index + 1}`,
      options: Array.isArray(question.options) ? question.options.map((option) => String(option || "")) : [],
      correct: Number(question.correct) || 0,
      xp: Number(question.xp) || 0,
      explanation: question.explanation || null,
      orderIndex: index + 1,
    };
  });

  await tx.question.deleteMany({
    where: {
      lessonId,
      id: { notIn: normalizedQuestions.map((question) => question.id) },
    },
  });

  for (const question of normalizedQuestions) {
    await tx.question.upsert({
      where: { id: question.id },
      update: {
        text: question.text,
        options: question.options,
        correct: question.correct,
        xp: question.xp,
        explanation: question.explanation,
        orderIndex: question.orderIndex,
      },
      create: {
        id: question.id,
        lessonId,
        text: question.text,
        options: question.options,
        correct: question.correct,
        xp: question.xp,
        explanation: question.explanation,
        orderIndex: question.orderIndex,
      },
    });
  }
}

router.get("/users", async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: { code: "user" } },
      include: { role: true },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(
      users.map((item) => ({
        id: item.id,
        email: item.email,
        username: item.username,
        role: item.role.code,
        xp: item.xp,
        level: item.level,
        createdAt: item.createdAt,
        lastLoginAt: item.lastLoginAt,
        isActive: item.isActive,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения пользователей", error: error.message });
  }
});

router.put("/users/:id/role", async (req, res) => {
  try {
    const { role } = req.body;
    if (!role || !["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "role должен быть admin или user" });
    }
    const targetRole = await prisma.role.findUnique({ where: { code: role } });
    if (!targetRole) return res.status(404).json({ message: "Роль не найдена" });

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { roleId: targetRole.id },
      include: { role: true },
    });
    return res.status(200).json({
      id: updated.id,
      email: updated.email,
      username: updated.username,
      role: updated.role.code,
      xp: updated.xp,
      level: updated.level,
    });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления роли", error: error.message });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    return res.status(200).json({ message: "Пользователь удален" });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка удаления пользователя", error: error.message });
  }
});

router.post("/chapters", async (req, res) => {
  try {
    const { slug, title, description, orderIndex } = req.body;
    if (!slug || !title || typeof orderIndex !== "number") {
      return res.status(400).json({ message: "slug, title и numeric orderIndex обязательны" });
    }

    const chapter = await prisma.chapter.create({
      data: { slug, title, description: description || null, orderIndex },
    });
    return res.status(201).json(chapter);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка создания главы", error: error.message });
  }
});

router.put("/chapters/:id", async (req, res) => {
  try {
    const chapter = await prisma.chapter.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return res.status(200).json(chapter);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления главы", error: error.message });
  }
});

router.delete("/chapters/:id", async (req, res) => {
  try {
    await prisma.chapter.delete({ where: { id: req.params.id } });
    return res.status(200).json({ message: "Глава удалена" });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка удаления главы", error: error.message });
  }
});

router.get("/stats", async (_req, res) => {
  try {
    const [usersCount, adminsCount, chaptersCount, lessonsCount, glossaryCount, users] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: { code: "admin" } } }),
      prisma.chapter.count(),
      prisma.lesson.count(),
      prisma.glossary.count(),
      prisma.user.findMany({ select: { xp: true } }),
    ]);
    const averageXp =
      users.length > 0 ? Math.round(users.reduce((sum, item) => sum + (item.xp || 0), 0) / users.length) : 0;
    return res.status(200).json({
      usersCount,
      adminsCount,
      chaptersCount,
      lessonsCount,
      glossaryCount,
      averageXp,
    });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения статистики", error: error.message });
  }
});

router.put("/lessons/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { questions, ...lessonPayload } = req.body;

    const lesson = await prisma.$transaction(async (tx) => {
      const updatedLesson = await tx.lesson.update({
        where: { id },
        data: cleanLessonPayload(lessonPayload),
      });
      await syncLessonQuestions(tx, id, questions);
      return tx.lesson.findUnique({
        where: { id: updatedLesson.id },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      });
    });

    return res.status(200).json(lesson);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления урока", error: error.message });
  }
});

router.put("/lessons", async (req, res) => {
  const { id, questions, ...payload } = req.body;
  if (!id) {
    return res.status(400).json({ message: "id урока обязателен в body для PUT /api/lessons" });
  }

  try {
    const lesson = await prisma.$transaction(async (tx) => {
      const updatedLesson = await tx.lesson.update({
        where: { id },
        data: cleanLessonPayload(payload),
      });
      await syncLessonQuestions(tx, id, questions);
      return tx.lesson.findUnique({
        where: { id: updatedLesson.id },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      });
    });
    return res.status(200).json(lesson);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления урока", error: error.message });
  }
});

router.delete("/glossary/:id", async (req, res) => {
  try {
    await prisma.glossary.delete({ where: { id: req.params.id } });
    return res.status(200).json({ message: "Термин удален" });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка удаления термина", error: error.message });
  }
});

router.post("/lessons", async (req, res) => {
  try {
    const { chapterId, slug, title, subtitle, description, difficulty, duration, tags, imageUrl, quizImageUrl, theory, baseXP, orderIndex, questions } = req.body;
    if (!chapterId || !slug || !title || !description || !difficulty || !theory || typeof orderIndex !== "number") {
      return res.status(400).json({ message: "Недостаточно данных для создания урока" });
    }

    const lesson = await prisma.$transaction(async (tx) => {
      const createdLesson = await tx.lesson.create({
        data: {
          chapterId,
          slug,
          title,
          subtitle,
          description,
          difficulty,
          duration,
          tags: tags || [],
          imageUrl,
          quizImageUrl,
          theory,
          baseXP: baseXP || 50,
          orderIndex,
        },
      });
      await syncLessonQuestions(tx, createdLesson.id, questions);
      return tx.lesson.findUnique({
        where: { id: createdLesson.id },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      });
    });
    return res.status(201).json(lesson);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка создания урока", error: error.message });
  }
});

router.delete("/lessons/:id", async (req, res) => {
  try {
    await prisma.lesson.delete({ where: { id: req.params.id } });
    return res.status(200).json({ message: "Урок удален" });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка удаления урока", error: error.message });
  }
});

router.post("/glossary", async (req, res) => {
  try {
    const { term, definition, category, sourceUrl, orderIndex } = req.body;
    if (!term || !definition) {
      return res.status(400).json({ message: "term и definition обязательны" });
    }

    const glossaryItem = await prisma.glossary.create({
      data: { term, definition, category, sourceUrl, orderIndex },
    });
    return res.status(201).json(glossaryItem);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка добавления термина", error: error.message });
  }
});

router.put("/glossary/:id", async (req, res) => {
  try {
    const glossaryItem = await prisma.glossary.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return res.status(200).json(glossaryItem);
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления термина", error: error.message });
  }
});

module.exports = router;
