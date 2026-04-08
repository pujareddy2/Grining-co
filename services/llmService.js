const axios = require("axios");
const config = require("../config/config");

async function requestGroq(messages) {
  if (!config.groqApiKey) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const response = await axios.post(
    config.groqEndpoint,
    {
      model: config.groqModel,
      messages,
      temperature: 0.8
    },
    {
      headers: {
        Authorization: `Bearer ${config.groqApiKey}`,
        "Content-Type": "application/json"
      },
      timeout: config.requestTimeoutMs
    }
  );

  return response?.data?.choices?.[0]?.message?.content;
}

async function requestOpenRouter(messages) {
  if (!config.openRouterApiKey) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }

  const response = await axios.post(
    config.openRouterEndpoint,
    {
      model: config.openRouterModel,
      messages,
      temperature: 0.8
    },
    {
      headers: {
        Authorization: `Bearer ${config.openRouterApiKey}`,
        "Content-Type": "application/json"
      },
      timeout: config.requestTimeoutMs
    }
  );

  return response?.data?.choices?.[0]?.message?.content;
}

async function generateReply({ systemPrompt, history, userMessage }) {
  const messages = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: userMessage }
  ];

  try {
    const groqReply = await requestGroq(messages);
    if (typeof groqReply === "string" && groqReply.trim()) {
      return groqReply.trim();
    }
    throw new Error("Groq returned invalid response");
  } catch (groqError) {
    try {
      const fallbackReply = await requestOpenRouter(messages);
      if (typeof fallbackReply === "string" && fallbackReply.trim()) {
        return fallbackReply.trim();
      }
      throw new Error("OpenRouter returned invalid response");
    } catch (fallbackError) {
      const error = new Error("All LLM providers failed");
      error.details = {
        groqError: groqError.message,
        fallbackError: fallbackError.message
      };
      throw error;
    }
  }
}

module.exports = { generateReply };
