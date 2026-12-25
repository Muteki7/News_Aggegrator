const axios = require("axios");
const genres = require("./genres");

const NEWS_URL = "https://newsdata.io/api/2/news";

// The free plan allows 200 requests a day and its news is 12 hours old anyway.
// With 16 genres plus headlines, a 3 hour cache needs at most 136 requests a day.
const CACHE_MS = 3 * 60 * 60 * 1000;
const RETRY_MS = 60 * 1000; // wait this long before retrying a failed request
const MAX_RUNNING = 3;
const MAX_DESCRIPTION = 200;
const cache = new Map();
const waiting = [];
let running = 0;

const isWebUrl = (url) => /^https?:\/\//i.test(url || "");

// Some publishers send the whole article as its description.
const shorten = (text) =>
  text.length <= MAX_DESCRIPTION ? text : text.slice(0, MAX_DESCRIPTION).replace(/\s+\S*$/, "") + "…";

const toArticle = (item) => ({
  title: item.title || "",
  description: shorten(item.meta_description || ""),
  url: item.url,
  image: isWebUrl(item.media?.image_url) ? item.media.image_url : null,
  source: item.source?.name || "Unknown",
  publishedAt: item.published_at,
});

const requestNews = async (filters) => {
  const response = await axios.get(NEWS_URL, {
    params: { country: "in", language: "en", remove_duplicate: 1, ...filters },
    headers: { "X-ACCESS-KEY": process.env.NEWS_API_KEY },
    timeout: 10000,
  });
  return response.data.results.filter((item) => isWebUrl(item.url)).map(toArticle);
};

// newsdata.io refuses requests that arrive in a big burst, so only a few run at once.
const limitRequests = async (task) => {
  if (running >= MAX_RUNNING) await new Promise((resolve) => waiting.push(resolve));
  else running++;
  try {
    return await task();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else running--;
  }
};

const getCached = (key, filters) => {
  const old = cache.get(key);
  if (old && Date.now() < old.expires) return old.articles;

  // Store the promise, so simultaneous visitors share one request.
  const entry = { expires: Date.now() + CACHE_MS };
  entry.articles = limitRequests(() => requestNews(filters)).catch((error) => {
    // Never log the whole error: it contains the API key.
    console.error(`News request failed (${key}):`, error.response?.status || error.message);
    entry.expires = Date.now() + RETRY_MS;
    // Old news is better than none.
    if (old) return old.articles;
    throw error;
  });
  cache.set(key, entry);
  return entry.articles;
};

const getHeadlines = () => getCached("headlines", { category: "top" });

// One request per genre, merged with the newest first. One failed genre doesn't
// break the feed, but if every genre fails, so does the request.
const getFeed = async (selectedGenres) => {
  const known = selectedGenres.filter((genre) => Object.hasOwn(genres, genre));
  const results = await Promise.allSettled(known.map((genre) => getCached(genre, genres[genre])));
  const loaded = results.filter((result) => result.status === "fulfilled");
  if (known.length > 0 && loaded.length === 0) throw results[0].reason;

  const byUrl = new Map(loaded.flatMap((result) => result.value).map((article) => [article.url, article]));
  return [...byUrl.values()].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
};

module.exports = { getHeadlines, getFeed };
