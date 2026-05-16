const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const prisma = require("../lib/prisma");

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";
const JWT_EXPIRES_IN = "7d";
const SALT_ROUNDS = 10;
const XP_PER_LEVEL = 500;

function levelFromXp(xp) {
  return Math.max(1, Math.floor((Number(xp) || 0) / XP_PER_LEVEL) + 1);
}

async function buildUserPayload(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      role: true,
      achievements: {
        include: { achievement: true },
      },
      progress: true,
    },
  });

  if (!user || !user.isActive) return null;

  const unlockedAchievements = user.achievements.map((item) => item.achievement.code);
  const completedLessons = user.progress.filter((p) => p.quizCompleted).map((p) => p.lessonId);
  const awardedTheoryLessons = user.progress.filter((p) => p.theoryCompleted).map((p) => p.lessonId);
  const awardedQuestions = user.progress.flatMap((p) =>
    Array.isArray(p.awardedQuestions) ? p.awardedQuestions : []
  );

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.username,
    role: user.role.code,
    xp: user.xp,
    level: user.level,
    avatarUrl:
      user.avatarUrl ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=1f2937&color=73F0D7`,
    unlockedAchievements,
    completedLessons,
    awardedTheoryLessons,
    awardedQuestions,
  };
}

function createTokenPayload(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role.code,
  };
}

exports.register = async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({ message: "email, username и password обязательны" });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      return res.status(409).json({ message: "Пользователь с таким email или username уже существует" });
    }

    const userRole = await prisma.role.findUnique({ where: { code: "user" } });
    if (!userRole) {
      return res.status(500).json({ message: "Роль user не найдена. Выполните сидинг базы." });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const createdUser = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        roleId: userRole.id,
      },
      include: { role: true },
    });

    const token = jwt.sign(createTokenPayload(createdUser), JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    const payload = await buildUserPayload(createdUser.id);
    return res.status(201).json({ token, user: payload });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка регистрации", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email и password обязательны" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Неверные учетные данные" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Неверные учетные данные" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = jwt.sign(createTokenPayload(user), JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    const payload = await buildUserPayload(user.id);
    return res.status(200).json({ token, user: payload });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка входа", error: error.message });
  }
};

exports.me = async (req, res) => {
  try {
    const user = await buildUserPayload(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения профиля", error: error.message });
  }
};

exports.updateMe = async (req, res) => {
  try {
    const { username, email, avatarUrl } = req.body;
    const data = {};
    if (typeof username === "string" && username.trim()) data.username = username.trim();
    if (typeof email === "string" && email.trim()) data.email = email.trim().toLowerCase();
    if (typeof avatarUrl === "string" && avatarUrl.trim()) data.avatarUrl = avatarUrl.trim();

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: "Нет данных для обновления" });
    }

    await prisma.user.update({ where: { id: req.user.id }, data });
    const user = await buildUserPayload(req.user.id);
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка обновления профиля", error: error.message });
  }
};

exports.deleteMe = async (req, res) => {
  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { isActive: false },
    });
    return res.status(200).json({ message: "Аккаунт деактивирован" });
  } catch (error) {
    return res.status(400).json({ message: "Ошибка удаления аккаунта", error: error.message });
  }
};
