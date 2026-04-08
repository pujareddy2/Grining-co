const express = require("express");
const { generateReply } = require("../services/llmService");
const {
  getOrCreateConversationId,
  getConversationMemory,
  addMessage,
  trimConversation,
  saveConversation
} = require("../services/memoryService");
const { buildSystemPrompt } = require("../services/personalityEngine");
const {
  validateChatRequest,
  validateBotResponse,
  enforceResponseRules
} = require("../utils/validator");

const router = express.Router();

router.post("/chat", async (req, res) => {
  const validation = validateChatRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const userMessage = req.body.message.trim();
  const conversationId = getOrCreateConversationId(req.body.conversationId);

  try {
    const historyBeforeUser = [...getConversationMemory(conversationId)];

    addMessage(conversationId, { role: "user", content: userMessage });

    const { systemPrompt } = buildSystemPrompt(userMessage);

    const rawReply = await generateReply({
      systemPrompt,
      history: historyBeforeUser,
      userMessage
    });

    let reply = rawReply;
    let responseValidation = validateBotResponse(reply);

    if (!responseValidation.valid) {
      reply = enforceResponseRules(reply);
      responseValidation = validateBotResponse(reply);
    }

    if (!responseValidation.valid) {
      reply = "🙂 I am calibrating career wisdom ||| please ask your question again";
    }

    addMessage(conversationId, { role: "assistant", content: reply });
    trimConversation(conversationId);
    saveConversation(conversationId);

    return res.status(200).json({
      reply,
      conversationId
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to generate response",
      details: error.details || error.message
    });
  }
});

module.exports = router;
