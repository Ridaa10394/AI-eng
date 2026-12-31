import express from "express";
import { createAgent } from "langchain";
import { llm } from "./llm.js";
import { jobMarketSearch } from "./tools.js";
import { validateAnalyzeRequest } from "./validate.js";
import { SYSTEM_PROMPT, buildProfileMessage } from "./prompt.js";

const agent = createAgent({
  model: llm,
  tools: [jobMarketSearch],
  systemPrompt: SYSTEM_PROMPT,
});

function extractText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

const app = express();
app.use(express.json());

app.post("/career/analyze", async (req, res) => {
  const result = validateAnalyzeRequest(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  try {
    const output = await agent.invoke(
      { messages: [{ role: "user", content: buildProfileMessage(result.value) }] },
      { recursionLimit: 12 }
    );

    const response = extractText(output.messages.at(-1)?.content);
    if (!response) throw new Error("Agent returned an empty response");

    return res.status(200).json({ response });
  } catch (err) {
    console.error("Analysis failed:", err.message);
    return res.status(502).json({ error: "Unable to complete the analysis right now. Please try again." });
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
