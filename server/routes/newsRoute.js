const express = require("express");
const auth = require("../middleware/auth");
const User = require("../models/User");
const { getHeadlines, getFeed } = require("../news");

const newsRoute = express.Router();

newsRoute.get("/headlines", async (req, res) => {
  try {
    res.json({ articles: await getHeadlines() });
  } catch {
    res.status(502).json({ message: "Could not load news. Please try again later." });
  }
});

newsRoute.get("/feed", auth, async (req, res) => {
  let user;
  try {
    user = await User.findById(req.userId);
  } catch (error) {
    console.error("Error loading user:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
  if (!user) return res.status(401).json({ message: "Please log in" });

  try {
    res.json({ articles: await getFeed(user.selectedGenres) });
  } catch {
    res.status(502).json({ message: "Could not load news. Please try again later." });
  }
});

module.exports = newsRoute;
