const path = require("path");
require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3000,
  memoryLimit: Number(process.env.MEMORY_LIMIT) || 10,
  groqApiKey: process.env.GROQ_API_KEY || "",
  openRouterApiKey: process.env.OPENROUTER_API_KEY || "",
  groqEndpoint: "https://api.groq.com/openai/v1/chat/completions",
  openRouterEndpoint: "https://openrouter.ai/api/v1/chat/completions",
  groqModel: "llama3-8b-8192",
  openRouterModel: "meta-llama/llama-3-8b-instruct:free",
  requestTimeoutMs: 15000,
  maxResponseLength: 1500,
  storePath: path.join(process.cwd(), "conversationStore.json")
};

module.exports = config;
