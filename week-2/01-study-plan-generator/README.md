# Week 2 – Assignment 01: Personalized AI Study Plan Generator

StudyPilot extension. A student previews an AI-generated, day-wise plan for a saved goal, edits it if needed, and saves it only after confirming. React + Vite client, Express + Mongoose server, LangChain `ChatOpenAI` pointed at OpenRouter.

## Run locally (Node 20+)
```bash
cd server
npm install
cp .env.example .env        # set MONGODB_URI and OPENROUTER_API_KEY
npm run seed                # creates the synthetic React goal (deadline = today + 4 days)
npm run dev
```
```bash
cd client
npm install
npm run dev                 # http://localhost:5173, /api is proxied to port 8006
```
If you change the server port, update the proxy in `client/vite.config.js` and `CLIENT_ORIGIN`. Never commit `.env`. There is no authentication: run locally with synthetic data only.

## API

`POST /api/plans/preview`
```json
{ "goalId": "<existing MongoDB goal ID>" }
```
200: `{ "goalId", "days", "availableHours", "goalVersion", "generatedPlan" }`. Nothing is written to the database.

`POST /api/plans/confirm`
```json
{ "goalId": "...", "goalVersion": "<goalVersion from preview>", "generatedPlan": "<approved text>" }
```
201: the saved StudyPlan (`source: "ai"`, matching `goalId`). The saved text is a student-approved, editable draft, not independently verified model output.

| Status | When |
| --- | --- |
| 400 | malformed or invalid goal ID, blank or over-50,000-character plan, bad `goalVersion`, deadline in the past or more than 30 days away (no model call is made) |
| 404 | goal not found |
| 409 | the goal was edited after the preview (`goalVersion` no longer matches `updatedAt`); a fresh preview is required |
| 502 | provider failure or empty model output (nothing is saved) |
| 500 | database error |

The existing goal, plan and assistant endpoints are unchanged; `POST /api/plans/generate` has been replaced by preview and confirm.

## What the model does vs what the code enforces
- **Model:** writes the day-by-day plain-text plan (objectives, time allocation, exercises, revision) from the prompt context.
- **JavaScript and MongoDB:** load the goal from the database (client-supplied hours or deadlines are never trusted), compute inclusive UTC calendar days, reject past or over-30-day deadlines before calling the model, calculate the hour budget, compare `goalVersion` with the goal's `updatedAt`, validate the plan text, and persist only on confirm.

## Structure
- `server/services/dates.service.js` – inclusive UTC day calculation and plan window rules
- `server/services/planner.service.js` and `server/prompts/PlanGenerationPrompt.js` – planner service and prompts
- `server/controllers/planGeneration.js` – preview and confirm
- `server/scripts/seed.js` – synthetic goal seeding
- `client/src/pages/Plans.jsx` – preview, regenerate and confirm controls

`OPENROUTER_BASE_URL` is optional and overrides the default `https://openrouter.ai/api/v1`.
