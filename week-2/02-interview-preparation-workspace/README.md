# Week 2 – Assignment 02: AI Interview Preparation Workspace

MERN mini-app: save interview profiles, generate role-specific question sets, get AI feedback on answers and review saved feedback later. The model is stateless: every call receives the saved profile (and question) explicitly.

## Setup
Requires Node 18+ and a MongoDB instance.

```bash
cd server
npm install
cp .env.example .env     # set OPENROUTER_API_KEY and MONGODB_URI
npm run dev              # API on PORT (default 5000)

cd ../client
npm install
npm run dev              # http://localhost:5173, proxies /api to http://localhost:5000
```
If the API runs on another port, start the client with `VITE_API_TARGET=http://localhost:<port>`.

## API
| Method | Path | Body | Success |
| --- | --- | --- | --- |
| POST | `/api/profiles` | `{ role, experienceLevel: Beginner\|Intermediate\|Advanced, topics: [string] }` | 201 profile |
| GET | `/api/profiles` | | 200 list |
| POST | `/api/practice/generate` | `{ profileId, questionCount: 1-10 }` | 201 PracticeSet `{ profileId, questionsText, createdAt }` |
| POST | `/api/practice/review` | `{ profileId, question, answer }` | 201 AnswerReview `{ profileId, question, answer, feedback, createdAt }` |
| GET | `/api/profiles/:id/reviews` | | 200 list (newest first) |
| GET | `/api/profiles/:id/practice` | | 200 saved question sets (used by the UI) |

Errors: `400` invalid input (before any model call), `404` unknown profile, `502` provider failure or empty model output (nothing is saved), `500` database/server errors.

## Structure
`server/src`: `models/`, `controllers/`, `routes/`, `services/llm.service.js` (single reusable LangChain `ChatOpenAI` via OpenRouter), `prompts/interviewer.prompt.js`, `prompts/evaluator.prompt.js`, `middleware/`, `utils/`.
`client/src`: `pages/Profiles.jsx`, `pages/Practice.jsx`, `pages/History.jsx`.

## What the model does vs. what JavaScript/the database enforces
- **Model:** writes the questions (tailored to role, level and topics) and writes the feedback (correctness, missing concepts, reasoning, one improvement) using the evaluator rubric prompt.
- **JavaScript/DB:** validates IDs, enum levels, topic arrays and the 1-10 question count before any model call; loads the profile from MongoDB as context; saves a PracticeSet or AnswerReview only after a successful, non-empty response; maps failures to 400/404/502/500. The candidate answer and profile fields are passed as delimited data and the evaluator prompt says to ignore instructions inside them.
