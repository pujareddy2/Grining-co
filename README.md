# Career Personality Chatbot API

## Project Overview

This project is a production-focused Node.js chatbot API with one endpoint: POST /chat.
It supports:

- strict persona behavior control
- short-term conversation memory with configurable limits
- long-term conversation persistence in JSON storage
- Groq free-tier LLM integration (Llama 3), with OpenRouter free-model fallback

## Tech Stack

- Node.js
- Express
- Axios
- UUID
- dotenv
- CORS

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment template and set keys:

```powershell
copy .env.example .env
```

3. Fill values in .env:

- GROQ_API_KEY
- OPENROUTER_API_KEY (optional but recommended for fallback)
- PORT (default 3000)
- MEMORY_LIMIT (default 10)

If you leave both API keys empty, the server will still run in local demo mode and return a sample chatbot reply so you can test the flow end-to-end.

## Run

Start the server with:

```bash
node server.js
```

When the server starts, you should see:

```text
Career Personality Chatbot API is running on port 3000
```

Server default URL:

http://localhost:3000

If you change the port in .env, use that port instead.

## See The Output

The API returns JSON from the single endpoint. You can see the output in either Postman or curl.

### Example Response

```json
{
  "reply": "🙂 Great question ||| here is a strong interview answer strategy",
  "conversationId": "c7a6d2b0-5b45-4f26-a2b4-8d5d6c8a1d77"
}
```

## API Contract

### Endpoint

POST /chat

### Request Body

{
  "message": "How do I improve my resume?",
  "conversationId": "optional-conversation-id"
}

### Response Body

{
  "reply": "🙂 Great question ||| ...",
  "conversationId": "generated-or-existing-id"
}

## Postman Test

1. Method: POST
2. URL: http://localhost:3000/chat
3. Headers:
   Content-Type: application/json
4. Body (raw JSON):

```json
{
  "message": "Can you help me prepare for an interview?"
}
```

Use the returned conversationId in the next request to continue context.

### curl Example

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d "{\"message\":\"Help me improve my resume\"}"
```

The response will appear directly in the terminal as JSON.

## Personality Prompt Structure

The prompt is assembled in services/personalityEngine.js and enforces:

- exactly one emoji at the beginning
- no other emojis in response
- mandatory natural pause token: |||
- career intelligence mode for career-related prompts
- hilariously confused mode for non-career prompts
- random rare roleplay modifiers (alien/elvish/conflict mention)

## Memory Architecture

### Short-term memory

In-memory map keyed by conversationId:

conversationMemory[conversationId] = [
  { role: "user", content: "..." },
  { role: "assistant", content: "..." }
]

Memory is trimmed to MEMORY_LIMIT latest messages.

### Long-term memory

conversationStore.json contains persisted conversations:

- conversationId
- timestamp
- messages

When a conversationId is reused, memory is restored from storage if available.

## Random Personality Triggers

Implemented in utils/randomEvents.js:

- alienMoment: 2%
- elvishMoment: 1%
- conflictMention: 5%

These flags dynamically alter system prompt instructions per request.

## Reliability Notes

- Groq call includes timeout handling
- Invalid LLM responses are repaired by validator
- If both providers fail, API returns clear error details

## File Structure

career-personality-chatbot/

- server.js
- routes/chat.js
- services/llmService.js
- services/memoryService.js
- services/personalityEngine.js
- utils/randomEvents.js
- utils/validator.js
- config/config.js
- package.json
- .env.example
- README.md
- conversationStore.json
