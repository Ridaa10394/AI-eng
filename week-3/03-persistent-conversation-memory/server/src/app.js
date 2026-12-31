import express from "express";
import { askTutor } from "./tutorService.js";
import { loadHistory, saveTurn, listConversations, conversationExists } from "./historyService.js";
import { validateChatRequest, isValidConversationId } from "./validate.js";

const app = express();
app.use(express.json());

function databaseError(res, err) {
  console.error("Database error:", err.message);
  return res.status(500).json({ error: "A database error occurred. Please try again." });
}

app.post("/api/tutor/chat", async (req, res) => {
  const result = validateChatRequest(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  const { conversationId, prompt } = result.value;

  let history;
  try {
    history = await loadHistory(conversationId);
  } catch (err) {
    return databaseError(res, err);
  }

  let response;
  try {
    response = await askTutor(history, prompt);
  } catch (err) {
    console.error("Tutor request failed:", err.message);
    return res.status(502).json({ error: "The tutor is unavailable right now. Please try again." });
  }

  try {
    await saveTurn(conversationId, prompt, response);
  } catch (err) {
    return databaseError(res, err);
  }

  return res.status(200).json({ conversationId, response });
});

app.get("/api/conversations", async (_req, res) => {
  try {
    return res.status(200).json(await listConversations());
  } catch (err) {
    return databaseError(res, err);
  }
});

app.get("/api/conversations/:id/messages", async (req, res) => {
  const { id } = req.params;
  if (!isValidConversationId(id)) {
    return res.status(400).json({ error: "Conversation id must be 1-100 letters, digits, hyphens or underscores." });
  }

  try {
    if (!(await conversationExists(id))) {
      return res.status(404).json({ error: "Conversation not found." });
    }
    const messages = await loadHistory(id);
    return res.status(200).json({ conversationId: id, messages });
  } catch (err) {
    return databaseError(res, err);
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
