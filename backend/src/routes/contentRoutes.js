const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

router.get("/chapters", async (_req, res) => {
  try {
    const chapters = await prisma.chapter.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: "asc" },
      include: {
        lessons: {
          where: { isPublished: true },
          orderBy: { orderIndex: "asc" },
          include: {
            questions: {
              orderBy: { orderIndex: "asc" },
            },
          },
        },
      },
    });

    return res.status(200).json(chapters);
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения глав", error: error.message });
  }
});

router.get("/glossary", async (_req, res) => {
  try {
    const terms = await prisma.glossary.findMany({
      where: { isPublished: true },
      orderBy: { term: "asc" },
    });
    return res.status(200).json(terms);
  } catch (error) {
    return res.status(500).json({ message: "Ошибка получения глоссария", error: error.message });
  }
});

module.exports = router;
