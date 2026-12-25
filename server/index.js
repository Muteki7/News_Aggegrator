require("dotenv").config({ path: require("path").join(__dirname, ".env"), quiet: true });

const missing = ["MONGODB_URI", "JWT_SECRET", "NEWS_API_KEY", "CLIENT_URL"].filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  console.error("Copy server/.env.example to server/.env and fill in the values.");
  process.exit(1);
}

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 4000;

mongoose.set("strictQuery", true);

mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log("Connected to DB");
}).catch((err) => {
  console.error("Error connecting to DB:", err);
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
