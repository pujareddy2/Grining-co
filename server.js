const express = require("express");
const cors = require("cors");
const config = require("./config/config");
const chatRoute = require("./routes/chat");

const app = express();

app.use(express.json());
app.use(cors());

app.use("/", chatRoute);

app.listen(config.port, () => {
  console.log(`Career Personality Chatbot API is running on port ${config.port}`);
});
