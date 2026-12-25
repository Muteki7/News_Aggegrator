const jwt = require("jsonwebtoken");

// Requires a valid login token and puts the user's ID on the request.
module.exports = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
  } catch {
    return res.status(401).json({ message: "Please log in" });
  }
  next();
};
