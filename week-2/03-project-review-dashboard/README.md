# Week 2 – Assignment 03: AI Project Submission Review Dashboard

MERN mini-app: an instructor saves a rubric, enters a synthetic submission (summary and optional code excerpt), requests an AI **draft** review, edits it and explicitly approves it. Drafts and approved feedback are stored separately.

## Setup
Requires Node 18+ and a MongoDB instance.

```bash
cd server
npm install
cp .env.example .env     # set OPENROUTER_API_KEY and MONGODB_URI
npm run seed             # optional: creates the mock "REST API Mini Project" rubric
npm run dev              # API on PORT (default 5000)

cd ../client
npm install
npm run dev              # http://localhost:5173, proxies /api to http://localhost:5000
```
If the API runs on another port, start the client with `VITE_API_TARGET=http://localhost:<port>`. The UI also has a "Fill mock rubric" button.

## API
| Method | Path | Body | Success |
| --- | --- | --- | --- |
| POST | `/api/rubrics` | `{ title, assignmentInstructions, criteria: [{ name, description }] }` | 201 |
| GET | `/api/rubrics` | | 200 |
| POST | `/api/submissions` | `{ rubricId, projectName, summary, codeExcerpt? }` | 201 |
| GET | `/api/submissions` | | 200 (rubric title populated) |
| POST | `/api/submissions/:id/reviews` | | 201 Review `{ submissionId, draftFeedback, status: "draft" }` |
| GET | `/api/submissions/:id/reviews` | | 200 drafts and approved reviews |
| PATCH | `/api/reviews/:id/approve` | `{ finalFeedback }` | 200 Review with `status: "approved"` |

Errors: `400` invalid IDs/text/lengths/criteria, `404` missing rubric/submission/review, `409` review already approved, `502` provider failure or empty output (no review is created), `500` database/server errors.

## Structure
`server/src`: `models/` (Rubric, Submission with `rubricId` ref, Review with `submissionId` ref), `controllers/`, `routes/`, `services/llm.service.js` (reusable LangChain `ChatOpenAI` via OpenRouter), `prompts/reviewer.prompt.js`, `middleware/`, `utils/`, `seed.js`.
`client/src`: `App.jsx`, `components/RubricForm.jsx`, `components/SubmissionForm.jsx`, `components/ReviewPanel.jsx`.

## What the model does vs. what JavaScript/the database enforces
- **Model:** drafts criterion-by-criterion observations, missing evidence and suggestions. The prompt says it has not run code or seen a repository, must not invent results or grades, must say "Insufficient evidence" when needed, and must treat the submission text as untrusted data.
- **JavaScript/DB:** rubric and instructions are placed in a trusted section, the student content in a separate delimited untrusted section; validates IDs, lengths and criteria before writes; creates a Review only after a successful non-empty response, always as `draft`; approval is an explicit PATCH from the UI button, uses an atomic `status: "draft"` filter so a second approval returns 409, stores the instructor's text in `finalFeedback` separately from `draftFeedback`, and marks the submission `reviewed`.
