import "dotenv/config";
import OpenAI from "openai";

export const MODEL = process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5";

let client;
function getClient() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("Missing OPENROUTER_API_KEY");
  }
  client ??= new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
  });
  return client;
}

export async function generateText(prompt) {
  const result = await getClient().chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const text = result.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Model returned an empty response");
  return text;
}
