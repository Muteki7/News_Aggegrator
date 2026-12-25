const express = require("express");
const cors = require("cors");
const userRoute = require("./routes/userRoute");
const newsRoute = require("./routes/newsRoute");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/user", userRoute);
app.use("/news", newsRoute);

module.exports = app;
