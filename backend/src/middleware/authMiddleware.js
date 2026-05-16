const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret";

exports.verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [, token] = authHeader.split(" ");

    if (!token) {
      return res.status(401).json({ message: "Требуется токен авторизации" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Невалидный или просроченный токен" });
  }
};

exports.checkAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Пользователь не авторизован" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Доступ только для админа" });
  }

  return next();
};
