const config = require("../config/config");

function validateChatRequest(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Request body is required." };
  }

  const { message, conversationId } = body;

  if (typeof message !== "string" || message.trim().length === 0) {
    return { valid: false, error: "message must be a non-empty string." };
  }

  if (message.length > 2000) {
    return { valid: false, error: "message exceeds max length of 2000 characters." };
  }

  if (conversationId !== undefined && typeof conversationId !== "string") {
    return { valid: false, error: "conversationId must be a string if provided." };
  }

  return { valid: true };
}

function hasSingleLeadingEmoji(text) {
  if (typeof text !== "string" || text.length === 0) {
    return false;
  }

  const leadingEmojiMatch = text.match(/^(\p{Extended_Pictographic}(?:\uFE0F)?)/u);
  if (!leadingEmojiMatch) {
    return false;
  }

  const remainder = text.slice(leadingEmojiMatch[0].length);
  const extraEmojis = remainder.match(/\p{Extended_Pictographic}/gu);

  return !extraEmojis || extraEmojis.length === 0;
}

function validateBotResponse(text) {
  if (typeof text !== "string" || text.trim().length === 0) {
    return { valid: false, reason: "empty response" };
  }

  if (!hasSingleLeadingEmoji(text)) {
    return { valid: false, reason: "emoji rule violated" };
  }

  if (!text.includes("|||")) {
    return { valid: false, reason: "missing natural pause token" };
  }

  if (text.length > config.maxResponseLength) {
    return { valid: false, reason: "response too long" };
  }

  return { valid: true };
}

function enforceResponseRules(text) {
  const source = String(text || "").trim();
  const extracted = source.match(/\p{Extended_Pictographic}(?:\uFE0F)?/u);
  const leading = extracted ? extracted[0] : "🙂";

  let body = source.replace(/^\p{Extended_Pictographic}(?:\uFE0F)?\s*/u, "");
  body = body.replace(/\p{Extended_Pictographic}(?:\uFE0F)?/gu, "").trim();

  if (!body.includes("|||")) {
    body = body.length > 0 ? `${body} |||` : "I am ready to help with your career questions |||";
  }

  let repaired = `${leading} ${body}`.trim();

  if (repaired.length > config.maxResponseLength) {
    repaired = repaired.slice(0, config.maxResponseLength - 4).trim() + " |||";
    repaired = repaired.replace(/\p{Extended_Pictographic}(?:\uFE0F)?/gu, "");
    repaired = `${leading} ${repaired}`.replace(/\s+/g, " ").trim();
  }

  return repaired;
}

module.exports = {
  validateChatRequest,
  validateBotResponse,
  enforceResponseRules
};
