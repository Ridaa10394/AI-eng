import express from "express";
import { llm } from "./llm.js";
import { validateEvaluateRequest } from "./validate.js";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt.js";

const app = express();
app.use(express.json());

app.post("/interview/evaluate", async (req, res) => {
  const result = validateEvaluateRequest(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  try {
    const message = await llm.invoke([
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserMessage(result.value) },
    ]);

    const response = typeof message.content === "string" ? message.content.trim() : "";
    if (!response) throw new Error("Model returned an empty response");

    return res.status(200).json({ response });
  } catch (err) {
    console.error("Evaluation failed:", err.message);
    return res.status(502).json({ error: "Unable to evaluate the answer right now. Please try again." });
  }
});

app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  console.error(err);
  return res.status(500).json({ error: "Internal server error." });
});

export default app;
