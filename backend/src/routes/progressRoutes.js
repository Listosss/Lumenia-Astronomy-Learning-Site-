const express = require("express");
const prisma = require("../lib/prisma");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();
const XP_PER_LEVEL = 500;

function levelFromXp(xp) {
  return Math.max(1, Math.floor((Number(xp) || 0) / XP_PER_LEVEL) + 1);
}

router.post("/progress", verifyToken, async (req, res) => {
  try {
    const { lessonId, theoryCompleted = false, quizCompleted = false, correctAnswers = 0, questionRewards = [] } = req.body;
    if (!lessonId) {
      return res.status(400).json({ message: "lessonId обязателен" });
    }

    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) return res.status(404).json({ message: "Урок не найден" });

    const existing = await prisma.userProgress.findUnique({
      where: { userId_lessonId: { userId: req.user.id, lessonId } },
    });

    const existingAwarded = new Set(Array.isArray(existing?.awardedQuestions) ? existing.awardedQuestions : []);
    const normalizedRewards = Array.isArray(questionRewards) ? questionRewards : [];
    const newRewards = normalizedRewards.filter((item) => item?.id && !existingAwarded.has(item.id));
    const questionXp = newRewards.reduce((sum, item) => sum + (Number(item.xp) || 0), 0);
    const theoryXp = theoryCompleted && !existing?.theoryCompleted ? lesson.baseXP : 0;
    const earnedNow = theoryXp + questionXp;

    const mergedAwarded = Array.from(
      new Set([...(existing?.awardedQuestions || []), ...newRewards.map((item) => item.id)])
    );

    await prisma.userProgress.upsert({
      where: { userId_lessonId: { userId: req.user.id, lessonId } },
      create: {
        userId: req.user.id,
        lessonId,
        theoryCompleted: Boolean(theoryCompleted),
        quizCompleted: Boolean(quizCompleted),
        correctAnswers: Number(correctAnswers) || 0,
        totalEarnedXP: earnedNow,
        awardedQuestions: mergedAwarded,
        completedAt: quizCompleted ? new Date() : null,
      },
      update: {
        theoryCompleted: existing?.theoryCompleted || Boolean(theoryCompleted),
        quizCompleted: existing?.quizCompleted || Boolean(quizCompleted),
        correctAnswers: Math.max(Number(correctAnswers) || 0, existing?.correctAnswers || 0),
        totalEarnedXP: (existing?.totalEarnedXP || 0) + earnedNow,
        awardedQuestions: mergedAwarded,
        completedAt: quizCompleted ? new Date() : existing?.completedAt,
      },
    });

    let user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (earnedNow > 0 && user) {
      const nextXp = user.xp + earnedNow;
      user = await prisma.user.update({
        where: { id: req.user.id },
        data: {
          xp: nextXp,
          level: levelFromXp(nextXp),
        },
      });
    }

    return res.status(200).json({
      message: "Прогресс сохранен",
      earnedNow,
      totalXp: user?.xp,
      level: user?.level,
    });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка сохранения прогресса", error: error.message });
  }
});

module.exports = router;
