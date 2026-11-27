const mongoose = require("mongoose");
const Todo = require("../models/Todo");
const { MAX_TODOS_PER_USER } = require("../config/limits");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const notFound = (res) => res.status(404).json({ message: "Todo not found" });

// GET /api/todos  (only the logged-in user's todos)
exports.getTodos = async (req, res, next) => {
  try {
    const todos = await Todo.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    next(err);
  }
};

// POST /api/todos
exports.createTodo = async (req, res, next) => {
  try {
    const count = await Todo.countDocuments({ user: req.user._id });
    if (count >= MAX_TODOS_PER_USER) {
      return res.status(403).json({
        message: `Limit reached: each account can hold ${MAX_TODOS_PER_USER} tasks. Delete a task to add a new one.`,
      });
    }

    const todo = await Todo.create({ title: req.body.title, user: req.user._id });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
};

// PUT /api/todos/:id
exports.updateTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return notFound(res);

    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title;
    if (req.body.completed !== undefined) updates.completed = req.body.completed;

    const todo = await Todo.findOneAndUpdate({ _id: id, user: req.user._id }, updates, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!todo) return notFound(res);
    res.json(todo);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/todos/:id
exports.deleteTodo = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return notFound(res);

    const todo = await Todo.findOneAndDelete({ _id: id, user: req.user._id });
    if (!todo) return notFound(res);
    res.json({ message: "Todo deleted", id });
  } catch (err) {
    next(err);
  }
};
