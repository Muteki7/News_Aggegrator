require("./setup");
const { test, afterEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../app");
const User = require("../models/User");

const newUser = { name: "Asha", email: "asha@example.com", password: "password1", selectedGenres: ["Sports"] };
const savedUser = async () => ({ ...newUser, _id: "user-1", password: await bcrypt.hash(newUser.password, 4) });
const token = () => jwt.sign({ userId: "user-1" }, process.env.JWT_SECRET);

afterEach(() => mock.restoreAll());

test("register stores a hashed password", async () => {
  const create = mock.method(User, "create", async () => {});
  const res = await request(app).post("/user/register").send(newUser);

  assert.equal(res.status, 201);
  const stored = create.mock.calls[0].arguments[0];
  assert.notEqual(stored.password, newUser.password);
  assert.ok(await bcrypt.compare(newUser.password, stored.password));
});

test("register refuses invalid input", async () => {
  const create = mock.method(User, "create", async () => {});
  for (const change of [{ name: " " }, { email: { $ne: null } }, { password: "short" }, { selectedGenres: ["Nope"] }]) {
    const res = await request(app).post("/user/register").send({ ...newUser, ...change });
    assert.equal(res.status, 400, JSON.stringify(change));
  }
  assert.equal(create.mock.callCount(), 0);
});

test("register refuses an email that is already taken", async () => {
  mock.method(User, "create", async () => {
    throw Object.assign(new Error("duplicate key"), { code: 11000 });
  });
  const res = await request(app).post("/user/register").send(newUser);
  assert.equal(res.status, 409);
});

test("login returns a token but never the password", async () => {
  const user = await savedUser();
  mock.method(User, "findOne", async () => user);
  const res = await request(app).post("/user/login").send(newUser);

  assert.equal(res.status, 200);
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).userId, "user-1");
  assert.deepEqual(res.body.user, { name: "Asha", email: "asha@example.com", selectedGenres: ["Sports"] });
});

test("login refuses a wrong password and an unknown email in the same way", async () => {
  const user = await savedUser();
  for (const found of [user, null]) {
    mock.method(User, "findOne", async () => found);
    const res = await request(app).post("/user/login").send({ ...newUser, password: "wrong-password" });
    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Wrong email or password");
    mock.restoreAll();
  }
});

test("account routes need a valid token", async () => {
  const update = mock.method(User, "findByIdAndUpdate", async () => ({}));
  const wrongToken = jwt.sign({ userId: "user-1" }, "another-secret");
  for (const route of ["editname", "editpassword", "addgenre", "deletegenre"]) {
    const noToken = await request(app).put(`/user/${route}`).send({ ...newUser, genre: "Sports" });
    assert.equal(noToken.status, 401, route);
    const badToken = await request(app).put(`/user/${route}`).auth(wrongToken, { type: "bearer" }).send({});
    assert.equal(badToken.status, 401, route);
  }
  assert.equal((await request(app).get("/user/me")).status, 401);
  assert.equal(update.mock.callCount(), 0);
});

test("edits apply to the logged-in user, not the email in the request", async () => {
  const update = mock.method(User, "findByIdAndUpdate", async () => ({}));
  const res = await request(app)
    .put("/user/editname")
    .auth(token(), { type: "bearer" })
    .send({ email: "someone-else@example.com", name: "New name" });

  assert.equal(res.status, 200);
  assert.deepEqual(update.mock.calls[0].arguments, ["user-1", { name: "New name" }]);
});
