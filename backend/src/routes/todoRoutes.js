const express = require("express");
const {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} = require("../controllers/todoController");
const { protect } = require("../middleware/authMiddleware");
const validateBody = require("../middleware/validateBody");

const router = express.Router();

router.use(protect); // every todo route requires a valid JWT

router.route("/").get(getTodos).post(validateBody({ title: "string" }, ["title"]), createTodo);
router.route("/:id").put(validateBody({ title: "string", completed: "boolean" }), updateTodo).delete(deleteTodo);

module.exports = router;
