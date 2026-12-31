# Week 1 – Assignment 02: AI Interview Feedback System

Express + LangChain (`ChatOpenAI` pointed at OpenRouter) backend that evaluates a candidate's answer to an interview question.

## Setup
```bash
npm install
cp .env.example .env   # then set OPENROUTER_API_KEY
npm start
```

## API
`POST /interview/evaluate`
```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function.",
  "referenceAnswer": "optional"
}
```
Returns `{ "response": "Score: ../10\nVerdict: ...\nStrengths: ...\nMissing concepts: ...\nImproved answer: ...\nFollow-up: ..." }`.
Invalid input -> `400` (the model is never called). Model failure -> generic `502`.

## Structure
- `src/llm.js` – single reusable LangChain chat model
- `src/validate.js` – request validation
- `src/prompt.js` – rubric, injection guard, output format
- `src/app.js` / `src/server.js` – Express route and startup
