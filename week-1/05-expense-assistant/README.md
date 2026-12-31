# Week 1 – Assignment 05: AI Smart Expense Assistant

Express + LangChain `createAgent()` with independent custom tools. All arithmetic happens in JavaScript, not in the LLM.

## Setup
```bash
npm install
cp .env.example .env   # set OPENROUTER_API_KEY
npm start
```

## API
`POST /expenses/chat`
```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```
Returns `{ "response": "..." }`. Invalid prompt -> `400`. Agent failure -> generic `502`.
Every tool execution is logged to the console as `[tool] ...`.

## Tools
- `get_total_expenses`
- `get_category_expenses` (`category`)
- `get_expense_breakdown`
- `get_budget_status` (optional `proposedSpend` so the affordability check is computed in code)
- `add_expense` (bonus): positive `amount` required and only runs when the user explicitly asks to add it. Changes live in memory and reset when the server restarts.

## Structure
- `src/data.js` – starter data and calculation functions
- `src/tools.js` – tool definitions with Zod schemas
- `src/prompt.js` – agent instructions
- `src/llm.js`, `src/app.js`, `src/server.js`, `src/validate.js`
