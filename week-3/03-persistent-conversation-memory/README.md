# Week 3 – Assignment 03: Persistent AI Conversation History

Upgrade of the tutor from Map/RAM memory (`../01-memory-enabled-tutor`) to MongoDB-backed storage, plus a small history API so an existing conversation can be reopened by id. The React client from Assignment 02 is adapted minimally: it lists saved conversations on load and loads their messages when you open one.

Milestone: database stage. The Array/Map versions stay independently runnable in `../01-memory-enabled-tutor` and `../02-multi-chat-ui`.

## Setup
```bash
cd server && npm install && cp .env.example .env   # set OPENROUTER_API_KEY and MONGODB_URI
npm start                                          # http://localhost:3001

cd client && npm install
npm run dev                                        # http://localhost:5173, proxies /api to :3001
npm run build
```
Use a local MongoDB (`mongodb://127.0.0.1:27017/persistent_tutor`) or an Atlas connection string, with synthetic data only. If the database is unreachable at startup the server still starts, retries every 5 seconds, and answers `500` until it connects.

## Data model
| Collection | Fields |
| --- | --- |
| `conversations` | `_id` (string conversation id), `title` (first prompt truncated to 100 chars, never changed afterwards), `createdAt`, `updatedAt` |
| `messages` | `_id` (ObjectId), `conversationId` (string reference, not an enforced foreign key), `role` (`user`/`assistant`), `content`, `createdAt`, `updatedAt` |

Compound index on `messages`: `{ conversationId: 1, createdAt: 1, _id: 1 }`, created on startup.

## API
`POST /api/tutor/chat` with `{ "conversationId": "chat-1", "prompt": "..." }` returns `{ "conversationId": "chat-1", "response": "..." }`.
`GET /api/conversations` returns `[{ "id", "title", "updatedAt" }]`, most recently updated first.
`GET /api/conversations/:id/messages` returns `{ "conversationId", "messages": [{ "role", "content" }] }` in chronological order; `404` for an unknown conversation.

| Status | Meaning |
| --- | --- |
| 400 | Invalid id (1-100 letters, digits, hyphens or underscores) or empty/oversized prompt, or malformed JSON |
| 404 | Unknown conversation (messages endpoint) |
| 502 | Provider failure or empty model output; nothing is written |
| 500 | Database failure; never reported as success |

The two GET routes never call the model.

## How history becomes model messages
1. `loadHistory(id)` runs `Message.find({ conversationId }, { role: 1, content: 1, _id: 0 }).sort({ createdAt: 1, _id: 1 }).lean()`: only that conversation's rows, only the two needed fields, plain objects, ordered by time with `_id` as the deterministic tie-breaker (the user and assistant rows of one turn can share a millisecond).
2. The rows are mapped to `{ role, content }` and passed to `buildMessages(history, prompt)`, which returns `[system prompt, ...history, current user prompt]`. The system prompt is never stored and the current prompt appears exactly once.
3. Only after a non-empty reply: `Conversation.updateOne({ _id }, { $setOnInsert: { title } }, { upsert: true })` creates metadata on the first successful turn and keeps the original title (timestamps bump `updatedAt` every turn), then `Message.insertMany` stores the user message followed by the assistant message. Both writes are awaited before the response is sent.

Persisted data alone does not give the model memory: the history is read back and sent explicitly on every request.

## Limits
- IDs partition history but do not establish ownership; anyone who knows an id can read or extend that conversation.
- Concurrent turns for the same id can read the same history and interleave their writes; there is no locking.
- The conversation upsert and the message insert are two writes without a transaction (a standalone local MongoDB has none). If the second write fails, an empty conversation record can remain and the client sees `500`.
- History grows without bound, so long conversations eventually exceed the model context window and cost more.
- `GET /api/conversations` is unpaginated.

## Structure
- `server/src/models/Conversation.js`, `Message.js` Mongoose models and index
- `server/src/historyService.js` queries and writes, `server/src/db.js` connection with retry
- `server/src/tutorService.js`, `prompt.js`, `validate.js`, `llm.js`, `app.js`, `server.js`
- `client/` adapted Assignment 02 client (`src/api.js` adds `fetchConversations` and `fetchMessages`)
