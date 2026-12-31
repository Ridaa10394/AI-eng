# Week 3 – Assignment 02: Multi-Conversation AI Chat UI

React (Vite) chat interface with **New Chat** and chat switching, talking to the Map-backed tutor backend from Assignment 01 (`server/` is a copy with identical behaviour).

Milestone: Map/RAM memory with local React state only. No MongoDB and no browser persistence; the persistent version is `../03-persistent-conversation-memory`.

## Setup
```bash
cd server && npm install && cp .env.example .env   # set OPENROUTER_API_KEY
npm start                                          # http://localhost:3001

cd client && npm install
npm run dev                                        # http://localhost:5173, proxies /api to :3001
npm run build                                      # production build
```
To point the dev proxy at another backend port: `API_TARGET=http://localhost:4000 npm run dev`.

## API (unchanged from Assignment 01)
`POST /api/tutor/chat` with `{ "conversationId": "<UUID>", "prompt": "..." }` returns `{ "conversationId": "<same UUID>", "response": "..." }`.
`DELETE /api/tutor/conversations/:id` returns `204`. Errors: `400` invalid input, `502` provider failure.

## UI behaviour
- Initial chat id comes from `crypto.randomUUID()` inside a lazy `useState` initializer; **New Chat** creates a new id in its click handler. An id is reused for every request of that chat.
- State is `{ chats: [{ id, title, messages }], activeId }`. Switching restores that chat's local transcript.
- Every request sends the active chat's id. The reply is written to the chat captured when the request started, and New Chat, switching and Send are disabled while a request is pending.
- Empty input shows a notice and sends nothing. A failed request (network error, 400, 502) appears as a distinct red error message and is never shown as an assistant reply.
- Refreshing the page clears the local chat list; nothing is persisted in the browser. The server's Map also disappears when the backend restarts.

## Limits
- IDs partition history but are not authentication.
- A browser refresh loses the chat list, so the old UUIDs (and the server-side history for them) become unreachable until the server restarts and wipes them.
- Server history is RAM-only, grows without bound, and concurrent requests for the same id are not serialized.

## Structure
- `server/` copy of the Assignment 01 backend (`src/app.js`, `historyService.js`, `tutorService.js`, `prompt.js`, `validate.js`, `llm.js`, `server.js`)
- `client/src/App.jsx` chat state and UI, `client/src/api.js` request helper, `client/vite.config.js` dev proxy
