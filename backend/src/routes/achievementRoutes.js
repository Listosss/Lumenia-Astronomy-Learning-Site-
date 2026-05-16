const express = require("express");
const prisma = require("../lib/prisma");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();
const XP_PER_LEVEL = 500;

function levelFromXp(xp) {
  return Math.max(1, Math.floor((Number(xp) || 0) / XP_PER_LEVEL) + 1);
}

router.get("/achievements", verifyToken, async (req, res) => {
  try {
    const rows = await prisma.userAchievement.findMany({
      where: { userId: req.user.id },
      include: { achievement: true },
    });
    return res.status(200).json(rows.map((row) => row.achievement.code));
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения достижений", error: error.message });
  }
});

router.post("/achievements/unlock", verifyToken, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: "code обязателен" });

    const achievement = await prisma.achievement.findUnique({ where: { code } });
    if (!achievement) return res.status(404).json({ message: "Достижение не найдено" });

    const existing = await prisma.userAchievement.findUnique({
      where: { userId_achievementId: { userId: req.user.id, achievementId: achievement.id } },
    });
    if (existing) {
      return res.status(200).json({
        unlocked: false,
        code,
        reason: "already_unlocked",
        achievement: {
          code: achievement.code,
          title: achievement.title,
          description: achievement.description,
          icon: achievement.icon,
          xpReward: achievement.xpReward,
        },
      });
    }

    await prisma.userAchievement.create({
      data: {
        userId: req.user.id,
        achievementId: achievement.id,
      },
    });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const nextXp = (user?.xp || 0) + (achievement.xpReward || 0);
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: nextXp, level: levelFromXp(nextXp) },
    });

    return res.status(200).json({
      unlocked: true,
      code,
      achievement: {
        code: achievement.code,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        xpReward: achievement.xpReward,
      },
      user: {
        xp: updatedUser.xp,
        level: updatedUser.level,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка разблокировки достижения", error: error.message });
  }
});

module.exports = router;
