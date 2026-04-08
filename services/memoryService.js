const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const config = require("../config/config");

const conversationMemory = {};

function ensureStoreFile() {
  if (!fs.existsSync(config.storePath)) {
    fs.writeFileSync(config.storePath, JSON.stringify({ conversations: {} }, null, 2), "utf-8");
  }
}

function readStore() {
  ensureStoreFile();

  try {
    const raw = fs.readFileSync(config.storePath, "utf-8");
    const parsed = JSON.parse(raw || "{}");
    if (!parsed.conversations || typeof parsed.conversations !== "object") {
      return { conversations: {} };
    }
    return parsed;
  } catch (error) {
    return { conversations: {} };
  }
}

function writeStore(data) {
  fs.writeFileSync(config.storePath, JSON.stringify(data, null, 2), "utf-8");
}

function getOrCreateConversationId(inputId) {
  return inputId && inputId.trim() ? inputId.trim() : uuidv4();
}

function getConversationMemory(conversationId) {
  if (!conversationMemory[conversationId]) {
    const store = readStore();
    const saved = store.conversations[conversationId];
    conversationMemory[conversationId] = Array.isArray(saved?.messages) ? saved.messages : [];
  }

  return conversationMemory[conversationId];
}

function addMessage(conversationId, message) {
  const history = getConversationMemory(conversationId);
  history.push(message);
  trimConversation(conversationId);
}

function trimConversation(conversationId) {
  const history = getConversationMemory(conversationId);
  if (history.length > config.memoryLimit) {
    conversationMemory[conversationId] = history.slice(-config.memoryLimit);
  }
}

function saveConversation(conversationId) {
  const store = readStore();
  store.conversations[conversationId] = {
    conversationId,
    timestamp: new Date().toISOString(),
    messages: getConversationMemory(conversationId)
  };
  writeStore(store);
}

module.exports = {
  getOrCreateConversationId,
  getConversationMemory,
  addMessage,
  trimConversation,
  saveConversation
};
