# Week 1 – Assignment 06: AI Shopping Advisor and Market Comparison Agent

Express + LangChain `createAgent()` combining internal store tools with Tavily web research. Filtering, stock checks and price arithmetic run in JavaScript.

## Setup
```bash
npm install
cp .env.example .env   # set OPENROUTER_API_KEY and TAVILY_API_KEY
npm start
```

## API
`POST /shopping/chat`
```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```
Returns `{ "response": "..." }`. Invalid prompt -> `400`. Agent failure -> generic `502`.
Every tool execution is logged to the console as `[tool] ...`.

## Tools
- `search_product` (`productName`)
- `filter_products` (`category`, optional inclusive `maxPrice`, optional `minRamGB`; results include stock)
- `check_stock` (`productName`)
- `calculate_cart_total` (bonus: `productNames`, optional `budget`)
- `web_search` (Tavily), used only for external research or explicit comparisons; failures are reported to the agent instead of crashing

## Structure
- `src/data.js` – catalogue and lookup/filter/total functions
- `src/tools.js` – tool definitions with Zod schemas
- `src/prompt.js` – agent instructions
- `src/llm.js`, `src/app.js`, `src/server.js`, `src/validate.js`
