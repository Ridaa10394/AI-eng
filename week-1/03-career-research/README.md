# Week 1 – Assignment 03: AI Career Research Assistant

Express + LangChain `createAgent()` with a Tavily search tool. The agent researches current job requirements, compares them with the student's skills and returns a four-week roadmap.

## Setup
```bash
npm install
cp .env.example .env   # set OPENROUTER_API_KEY and TAVILY_API_KEY
npm start
```

## API
`POST /career/analyze`
```json
{
  "targetRole": "Backend Developer",
  "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"],
  "experienceLevel": "Fresher",
  "location": "India",
  "weeksAvailable": 6
}
```
`currentSkills` may be an empty array (beginner). `weeksAvailable` is optional (integer 1-52) and adapts the roadmap length.
Returns `{ "response": "..." }` containing market requirements, strengths, gaps, roadmap, project ideas and source URLs.
Invalid input -> `400`. Agent or model failure -> generic `502`. If search fails, the agent discloses it in the response.

## Structure
- `src/llm.js` – reusable chat model
- `src/tools.js` – Tavily search wrapped so failures are reported to the agent
- `src/prompt.js` – research process, evidence rules, output format
- `src/validate.js` – request validation
- `src/app.js` / `src/server.js` – agent, route and startup
