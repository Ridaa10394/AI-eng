import { llm } from "./llm.js";
import { buildMessages } from "./prompt.js";

export function extractText(content) {
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

export async function askTutor(history, prompt) {
  const message = await llm.invoke(buildMessages(history, prompt));
  const text = extractText(message.content);
  if (!text) throw new Error("Model returned an empty response");
  return text;
}
