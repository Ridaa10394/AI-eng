import express from "express";
import { askTutor } from "./tutorService.js";
import { getHistory, appendTurn, clearConversation } from "./historyService.js";
import { validateChatRequest, isValidConversationId } from "./validate.js";

const app = express();
app.use(express.json());

app.post("/api/tutor/chat", async (req, res) => {
  const result = validateChatRequest(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  const { conversationId, prompt } = result.value;

  try {
    const response = await askTutor(getHistory(conversationId), prompt);
    appendTurn(conversationId, prompt, response);
    return res.status(200).json({ conversationId, response });
  } catch (err) {
    console.error("Tutor request failed:", err.message);
    return res.status(502).json({ error: "The tutor is unavailable right now. Please try again." });
  }
});

app.delete("/api/tutor/conversations/:id", (req, res) => {
  if (!isValidConversationId(req.params.id)) {
    return res.status(400).json({ error: `Conversation id must be 1-100 letters, digits, hyphens or underscores.` });
  }
  clearConversation(req.params.id);
  return res.status(204).end();
});

app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  console.error(err);
  return res.status(500).json({ error: "Internal server error." });
});

export default app;
