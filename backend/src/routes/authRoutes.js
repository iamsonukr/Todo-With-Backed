const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const validateBody = require("../middleware/validateBody");

const router = express.Router();

router.post("/register", validateBody({ name: "string", email: "string", password: "string" }, ["name", "email", "password"]), register);
router.post("/login", validateBody({ email: "string", password: "string" }, ["email", "password"]), login);
router.get("/me", protect, getMe);

module.exports = router;
