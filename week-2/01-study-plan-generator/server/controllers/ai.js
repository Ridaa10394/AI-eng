import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { getHistory, saveTurn } from "../services/memory.service.js";

export async function chat(req, res) {
  try {
    const { prompt, conversationId } = req.body ?? {};

    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "A valid prompt is required" });
    }

    if (typeof conversationId !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)) {
      return res.status(400).json({ error: "A valid conversation ID is required" });
    }

    const userMessage = prompt.trim();
    const history = await getHistory(conversationId);

    const messages = [
      { role: "system", content: STUDY_ASSISTANT_SYSTEM_PROMPT },
      ...history,
      { role: "user", content: userMessage },
    ];

    let result;
    try {
      result = await llm.invoke(messages);
    } catch (error) {
      console.error("LLM Error:", error.name);
      return res.status(502).json({ error: "Failed to generate AI response" });
    }

    const response = result.text?.trim();
    if (!response) {
      return res.status(502).json({ error: "AI returned an empty response" });
    }

    await saveTurn(conversationId, userMessage, response);

    return res.status(200).json({ conversationId, response });
  } catch (error) {
    console.error("Chat Error:", error.name);
    return res.status(500).json({ error: "Failed to process conversation" });
  }
}

export async function getConversations(req, res) {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({
      error: "Conversation history requires authentication in production",
    });
  }

  try {
    const conversations = await Conversation.find({}).sort({ updatedAt: -1, _id: 1 }).lean();
    const conversationIds = conversations.map((conversation) => conversation._id);

    const messages = await Message.find({ conversationId: { $in: conversationIds } })
      .sort({ createdAt: 1, _id: 1 })
      .lean();

    const messagesByConversation = new Map();
    for (const message of messages) {
      if (!messagesByConversation.has(message.conversationId)) {
        messagesByConversation.set(message.conversationId, []);
      }
      messagesByConversation.get(message.conversationId).push(message);
    }

    const history = conversations.map((conversation) => ({
      ...conversation,
      messages: messagesByConversation.get(conversation._id) || [],
    }));

    res.set("Cache-Control", "no-store");
    return res.status(200).json({ conversations: history });
  } catch (error) {
    console.error("Conversation History Error:", error.name);
    return res.status(500).json({ error: "Failed to fetch conversations" });
  }
}
