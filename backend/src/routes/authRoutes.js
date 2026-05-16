const express = require("express");
const { deleteMe, login, me, register, updateMe } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyToken, me);
router.put("/me", verifyToken, updateMe);
router.delete("/me", verifyToken, deleteMe);

module.exports = router;
