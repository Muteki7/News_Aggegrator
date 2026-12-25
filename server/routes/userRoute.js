const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");
const genres = require("../genres");
const User = require("../models/User");

const userRoute = express.Router();

const SALT_ROUNDS = 10;
const PASSWORD_RULE = "Password must be at least 8 characters (72 bytes maximum)";

// Checking types also stops objects like { "$ne": null } reaching a database query.
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isEmail = (value) => isText(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const isGenre = (value) => typeof value === "string" && Object.hasOwn(genres, value);
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
const isPassword = (value) =>
  typeof value === "string" && value.length >= 8 && Buffer.byteLength(value) <= 72;
const cleanEmail = (email) => email.trim().toLowerCase();

// The only user fields that may leave the server.
const publicUser = ({ name, email, selectedGenres }) => ({ name, email, selectedGenres });

const serverError = (res, action, error) => {
  console.error(`Error ${action}:`, error.message);
  res.status(500).json({ message: "Internal Server Error" });
};

userRoute.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email: cleanEmail(email) });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Wrong email or password" });
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "login success", token, user: publicUser(user) });
  } catch (error) {
    serverError(res, "during login", error);
  }
});

userRoute.post("/register", async (req, res) => {
  const { name, email, password, selectedGenres } = req.body;
  if (!isText(name)) return res.status(400).json({ message: "Name is required" });
  if (!isEmail(email)) return res.status(400).json({ message: "A valid email is required" });
  if (!isPassword(password)) return res.status(400).json({ message: PASSWORD_RULE });
  if (!Array.isArray(selectedGenres) || selectedGenres.length === 0 || !selectedGenres.every(isGenre)) {
    return res.status(400).json({ message: "Choose at least one valid genre" });
  }

  try {
    await User.create({
      name: name.trim(),
      email: cleanEmail(email),
      password: await bcrypt.hash(password, SALT_ROUNDS),
      selectedGenres: [...new Set(selectedGenres)],
    });
    res.status(201).json({ message: "successful" });
  } catch (error) {
    // 11000 is MongoDB's duplicate key error: the email is already taken.
    if (error.code === 11000) {
      return res.status(409).json({ message: "This email is already registered" });
    }
    serverError(res, "during registration", error);
  }
});

userRoute.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: "Please log in" });
    res.json({ user: publicUser(user) });
  } catch (error) {
    serverError(res, "loading user", error);
  }
});

// Every edit applies to the logged-in user, never to an email sent in the request.
const updateUser = async (req, res, change, message) => {
  try {
    const user = await User.findByIdAndUpdate(req.userId, change);
    if (!user) return res.status(401).json({ message: "Please log in" });
    res.json({ message });
  } catch (error) {
    serverError(res, "updating user", error);
  }
};

userRoute.put("/editname", auth, (req, res) => {
  const { name } = req.body;
  if (!isText(name)) return res.status(400).json({ message: "Name is required" });
  return updateUser(req, res, { name: name.trim() }, "Name updated successfully");
});

userRoute.put("/editpassword", auth, async (req, res) => {
  const { password } = req.body;
  if (!isPassword(password)) return res.status(400).json({ message: PASSWORD_RULE });
  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  return updateUser(req, res, { password: hash }, "Password updated successfully");
});

userRoute.put("/addgenre", auth, (req, res) => {
  const { genre } = req.body;
  if (!isGenre(genre)) return res.status(400).json({ message: "Choose a valid genre" });
  return updateUser(req, res, { $addToSet: { selectedGenres: genre } }, "Genre added successfully");
});

userRoute.put("/deletegenre", auth, (req, res) => {
  const { genre } = req.body;
  if (typeof genre !== "string") return res.status(400).json({ message: "Choose a valid genre" });
  return updateUser(req, res, { $pull: { selectedGenres: genre } }, "Genre deleted successfully");
});

module.exports = userRoute;
