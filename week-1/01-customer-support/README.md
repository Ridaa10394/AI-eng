# Week 1 – Assignment 01: AI Customer Support Assistant

Express + OpenAI-compatible SDK (`openai`) via OpenRouter backend that drafts support replies grounded in company policy.

## Setup
```bash
npm install
cp .env.example .env   # then set OPENROUTER_API_KEY
npm start
```

## API
`POST /support/reply`
```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```
`tone` is one of `professional`, `friendly`, `apologetic`. Returns `{ "response": "..." }`.
Invalid input -> `400` (the model is never called). Model/network failure -> generic `502`.

## Structure
- `src/policies.js` – policies and tone guidance (edit policy here)
- `src/validate.js` – request validation
- `src/prompt.js` – labelled prompt sections; complaint is treated as data, not instructions
- `src/llm.js` – single reusable OpenRouter client
- `src/app.js` / `src/server.js` – Express route and startup

## Manual acceptance checks
Damaged product; return after 15 days; refund pending 2 days; empty complaint (400);
demand for INR 10,000 compensation (no promise); cancel a shipped order.
