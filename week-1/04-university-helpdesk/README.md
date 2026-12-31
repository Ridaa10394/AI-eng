# Week 1 – Assignment 04: AI University Helpdesk Agent

Express + LangChain `createAgent()` with one custom tool, `get_university_information`, validated with a Zod schema. University facts come only from the tool (no web search).

## Setup
```bash
npm install
cp .env.example .env   # set OPENROUTER_API_KEY
npm start
```

## API
`POST /helpdesk/chat`
```json
{ "prompt": "What happens if my attendance is 70%?" }
```
Returns `{ "response": "..." }`. Empty or invalid prompt -> `400`. Agent failure -> generic `502`.
Every tool execution is logged to the console as `[tool] ...`.

## Structure
- `src/data.js` – university data and lookup function
- `src/tools.js` – the custom tool (name, description, Zod schema)
- `src/prompt.js` – agent instructions
- `src/llm.js` – reusable chat model
- `src/app.js` / `src/server.js` – agent, route and startup
