import { ChatOpenAI } from "@langchain/openai";
import { ProviderError } from "../utils/errors.js";

let model;

function getModel() {
  model ??= new ChatOpenAI({
    model: process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5",
    apiKey: process.env.OPENROUTER_API_KEY,
    temperature: 0.4,
    maxTokens: 1500,
    maxRetries: 0,
    configuration: { baseURL: "https://openrouter.ai/api/v1" },
  });
  return model;
}

export async function generateText(systemPrompt, userMessage) {
  let message;
  try {
    message = await getModel().invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ]);
  } catch (err) {
    throw new ProviderError(err.message);
  }

  const content = message.content;
  const text = typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((part) => (typeof part === "string" ? part : part?.text ?? "")).join("")
      : "";

  if (!text.trim()) throw new ProviderError("Model returned an empty response");
  return text.trim();
}
