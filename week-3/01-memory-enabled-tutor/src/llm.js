import "dotenv/config";
import { ChatOpenAI } from "@langchain/openai";

export const llm = new ChatOpenAI({
  model: process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5",
  apiKey: process.env.OPENROUTER_API_KEY,
  temperature: 0.4,
  maxTokens: 800,
  maxRetries: 1,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
});
