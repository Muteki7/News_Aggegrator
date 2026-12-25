require("./setup");
const { test, afterEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../app");
const User = require("../models/User");

// Successful results are cached between tests, so each test uses different genres.
const item = (url, published_at) => ({ title: "Story", url, published_at });
const reply = (results) => ({ data: { results } });
const getFeed = (selectedGenres) => {
  mock.method(User, "findById", async () => ({ selectedGenres }));
  const token = jwt.sign({ userId: "user-1" }, process.env.JWT_SECRET);
  return request(app).get("/news/feed").auth(token, { type: "bearer" });
};

afterEach(() => mock.restoreAll());

test("the feed needs a login", async () => {
  assert.equal((await request(app).get("/news/feed")).status, 401);
});

test("the feed merges genres, newest first, without duplicates or unsafe links", async () => {
  mock.method(axios, "get", async (url, { params }) =>
    params.category === "sports"
      ? reply([item("https://a.com/old", "2026-01-01"), item("https://a.com/both", "2026-01-02")])
      : reply([item("https://a.com/both", "2026-01-02"), item("https://a.com/new", "2026-01-03"), item("javascript:alert(1)", "2026-01-04")])
  );
  const res = await getFeed(["Sports", "Health"]);

  assert.equal(res.status, 200);
  assert.deepEqual(res.body.articles.map((a) => a.url), ["https://a.com/new", "https://a.com/both", "https://a.com/old"]);
});

test("long descriptions are shortened", async () => {
  mock.method(axios, "get", async () =>
    reply([{ ...item("https://a.com/long", "2026-01-01"), meta_description: "word ".repeat(500) }])
  );
  const { description } = (await getFeed(["World"])).body.articles[0];

  assert.ok(description.length <= 201);
  assert.ok(description.endsWith("word…"));
});

test("one failed genre doesn't break the feed", async () => {
  mock.method(console, "error", () => {});
  mock.method(axios, "get", async (url, { params }) => {
    if (params.category === "science") throw new Error("offline");
    return reply([item("https://a.com/food", "2026-01-01")]);
  });
  const res = await getFeed(["Science", "Food"]);

  assert.equal(res.status, 200);
  assert.equal(res.body.articles.length, 1);
});

test("a news outage returns an error without logging the API key", async () => {
  const log = mock.method(console, "error", () => {});
  mock.method(axios, "get", async (url, config) => {
    throw Object.assign(new Error("offline"), { config });
  });
  const res = await request(app).get("/news/headlines");

  assert.equal(res.status, 502);
  assert.ok(log.mock.callCount() > 0);
  assert.ok(!JSON.stringify(log.mock.calls.map((call) => call.arguments)).includes("test-key"));
});

test("results are cached", async () => {
  const get = mock.method(axios, "get", async () => reply([item("https://a.com/tech", "2026-01-01")]));
  await getFeed(["Technology"]);
  await getFeed(["Technology"]);
  assert.equal(get.mock.callCount(), 1);
});
