const { test } = require("node:test");
const assert = require("node:assert/strict");
const validateBody = require("../src/middleware/validateBody");
const { errorHandler } = require("../src/middleware/errorHandler");

function response() {
  return {
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("invalid bodies and field types return 400 before reaching controllers", () => {
  const validate = validateBody({ email: "string", password: "string" }, ["email", "password"]);
  for (const body of [undefined, null, [], {}, { email: {}, password: "secret" }, { email: "a@b.com", password: 123456 }]) {
    const res = response();
    validate({ body }, res, () => assert.fail("Invalid request reached controller"));
    assert.equal(res.statusCode, 400);
  }
});

test("bcrypt byte limit rejects multibyte passwords before truncation", () => {
  const res = response();
  validateBody({ password: "string" }, ["password"])(
    { body: { password: "é".repeat(37) } }, res, () => assert.fail("Password accepted")
  );
  assert.equal(res.statusCode, 400);
});

test("boolean updates remain booleans", () => {
  const validate = validateBody({ completed: "boolean" });
  const res = response();
  validate({ body: { completed: "false" } }, res, () => assert.fail("String accepted"));
  assert.equal(res.statusCode, 400);
  let accepted = false;
  validate({ body: { completed: false } }, response(), () => { accepted = true; });
  assert.equal(accepted, true);
});

test("JSON parsing errors preserve client error status", () => {
  for (const [type, code] of [["entity.parse.failed", 400], ["entity.too.large", 413]]) {
    const res = response();
    errorHandler({ type }, {}, res, () => {});
    assert.equal(res.statusCode, code);
  }
});

test("password save hook works with current Mongoose and bcrypt", async () => {
  const User = require("../src/models/User");
  const original = User.collection.insertOne;
  User.collection.insertOne = async () => ({ acknowledged: true });
  try {
    const user = new User({ name: "Test", email: "test@example.com", password: "secret123" });
    await user.save();
    assert.notEqual(user.password, "secret123");
    assert.equal(await user.comparePassword("secret123"), true);
    assert.equal(await user.comparePassword("incorrect"), false);
  } finally {
    User.collection.insertOne = original;
  }
});

test("database outages propagate instead of invalidating a valid session", async () => {
  const User = require("../src/models/User");
  const jwt = require("jsonwebtoken");
  const { protect } = require("../src/middleware/authMiddleware");
  const original = User.findById;
  const secret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "regression-test-secret";
  const failure = new Error("Database unavailable");
  User.findById = async () => { throw failure; };
  try {
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);
    let received;
    const res = response();
    await protect({ headers: { authorization: `Bearer ${token}` } }, res, (err) => { received = err; });
    assert.equal(received, failure);
    assert.equal(res.statusCode, undefined);
  } finally {
    User.findById = original;
    if (secret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = secret;
  }
});

test("Express routes reject malformed authentication requests without a database", async () => {
  const express = require("express");
  const app = express();
  app.use(express.json());
  app.use("/api/auth", require("../src/routes/authRoutes"));
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/auth/login`;
    for (const body of ["{", "{}", '{"email":{},"password":"secret"}']) {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      assert.equal(res.status, 400);
      assert.equal(typeof (await res.json()).message, "string");
    }
  } finally {
    await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  }
});
