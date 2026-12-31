import express from "express";
import { validateSupportRequest } from "./validate.js";
import { buildPrompt } from "./prompt.js";
import { generateText as defaultGenerate } from "./llm.js";

export function createApp({ generate = defaultGenerate } = {}) {
  const app = express();
  app.use(express.json());

  app.post("/support/reply", async (req, res) => {
    const result = validateSupportRequest(req.body);
    if (!result.ok) return res.status(400).json({ error: result.error });

    try {
      const response = await generate(buildPrompt(result.value));
      return res.status(200).json({ response });
    } catch (err) {
      console.error("Generation failed:", err.message);
      return res.status(502).json({ error: "Unable to generate a reply right now. Please try again." });
    }
  });

  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    console.error(err);
    return res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
