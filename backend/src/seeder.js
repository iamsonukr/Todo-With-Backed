require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Todo = require("./models/Todo");

const DEMO = {
  name: "Demo User",
  email: process.env.DEMO_EMAIL || "demo@example.com",
  password: process.env.DEMO_PASSWORD || "Demo@1234",
};

const HOUR = 60 * 60 * 1000;
const ago = (hours) => new Date(Date.now() - hours * HOUR);

// [title, completed, created N hours ago]
const SAMPLE_TODOS = [
  ["Set up the project repository", true, 120],
  ["Design the database schema", true, 100],
  ["Build the REST API endpoints", true, 76],
  ["Add JWT authentication", true, 52],
  ["Create the React login screen", true, 30],
  ["Write the README with setup steps", false, 26],
  ["Add a server status indicator", true, 20],
  ["Review pull request from teammate", false, 14],
  ["Plan next sprint tasks", false, 9],
  ["Fix spacing on the mobile layout", false, 5],
  ["Buy groceries for the week", false, 3],
  ["Book a dentist appointment", false, 1],
];

const seed = async () => {
  await connectDB();

  // Create the demo user, or reset it if it already exists
  let user = await User.findOne({ email: DEMO.email });
  if (user) {
    user.name = DEMO.name;
    user.password = DEMO.password; // re-hashed by the pre-save hook
    await user.save();
    const removed = await Todo.deleteMany({ user: user._id });
    console.log(`Reset existing demo user (removed ${removed.deletedCount} old todos)`);
  } else {
    user = await User.create(DEMO);
    console.log("Created demo user");
  }

  // createdAt is set explicitly so the demo list shows varied timestamps
  const docs = SAMPLE_TODOS.map(([title, completed, hoursAgo]) => ({
    user: user._id,
    title,
    completed,
    createdAt: ago(hoursAgo),
  }));
  await Todo.create(docs);

  console.log(`Seeded ${docs.length} todos`);
  console.log(`\nDemo login:\n  email:    ${DEMO.email}\n  password: ${DEMO.password}\n`);
};

seed()
  .catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
