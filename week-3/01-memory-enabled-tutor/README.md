# Week 3 – Assignment 01: Memory-Enabled Coding Tutor

Express + LangChain (`ChatOpenAI` through OpenRouter) coding tutor whose conversation memory is managed by the application, not the model. LLM calls are stateless, so every request explicitly sends the system prompt, the earlier user/assistant messages of that conversation, and the current prompt.

Milestone: this folder is the **Array -> Map** stage. The MongoDB version is `../03-persistent-conversation-memory`.

## Setup
```bash
npm install
cp .env.example .env   # set OPENROUTER_API_KEY
npm start              # http://localhost:3001
npm run demo           # prints the stateless -> array -> Map trace (makes a few short model calls)
```

## API
`POST /api/tutor/chat`
```json
{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }
```
200: `{ "conversationId": "chat-1", "response": "..." }`
400: invalid id (1-100 letters, digits, hyphens or underscores) or empty/oversized prompt. 502: provider failure or empty model output.

`DELETE /api/tutor/conversations/:id` -> `204`. Clears only that conversation; reusing the id starts an empty history. Invalid id -> `400`.

## How memory works
- `src/historyService.js` keeps a `Map<conversationId, [{role, content}]>`.
- `src/prompt.js` `buildMessages(history, prompt)` returns `[system, ...history, current user prompt]` in chronological order; the system prompt is never stored in history and the current prompt appears exactly once.
- A turn (user prompt + assistant reply) is appended only after the model returned a non-empty response, so a failed request leaves history unchanged.

## Stages demonstrated (`demo/stages.js`)
1. **Stateless**: input is `[system, user]` only; asking "which language do I prefer?" fails.
2. **One shared array**: a single array used by everyone. Student A's later request contains student B's messages, so the answer is polluted (synthetic data).
3. **Map by conversation id**: each id gets its own history; chat A sees only chat A's messages.

The demo prints the model input (roles and shortened content) at each step; the system prompt is shown as `<system prompt>`. No credentials are logged.

## Limits
- History lives in RAM: restarting the server wipes every conversation.
- Ids partition history but are not authentication; anyone who knows an id can use it.
- Two concurrent requests for the same id may read the same history and append in either order.
- History grows without bound, so long conversations eventually exceed the model context window and cost more.

## Structure
- `src/llm.js` reusable chat model, `src/prompt.js` system prompt and message assembly
- `src/tutorService.js` model call and text extraction, `src/historyService.js` Map store
- `src/validate.js`, `src/app.js`, `src/server.js`, `demo/stages.js`
