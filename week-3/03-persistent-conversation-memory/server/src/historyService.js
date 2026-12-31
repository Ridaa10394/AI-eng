import { Conversation } from "./models/Conversation.js";
import { Message } from "./models/Message.js";

const TITLE_LENGTH = 100;

export async function loadHistory(conversationId) {
  const documents = await Message.find({ conversationId }, { role: 1, content: 1, _id: 0 })
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  return documents.map(({ role, content }) => ({ role, content }));
}

export async function saveTurn(conversationId, prompt, response) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: prompt.slice(0, TITLE_LENGTH) } },
    { upsert: true }
  );
  await Message.insertMany([
    { conversationId, role: "user", content: prompt },
    { conversationId, role: "assistant", content: response },
  ]);
}

export async function listConversations() {
  const documents = await Conversation.find({}, { title: 1, updatedAt: 1 })
    .sort({ updatedAt: -1, _id: 1 })
    .lean();
  return documents.map((document) => ({
    id: document._id,
    title: document.title,
    updatedAt: document.updatedAt,
  }));
}

export async function conversationExists(conversationId) {
  return (await Conversation.exists({ _id: conversationId })) !== null;
}
