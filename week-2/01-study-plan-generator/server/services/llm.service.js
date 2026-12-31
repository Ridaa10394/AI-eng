import "dotenv/config";
import { ChatOpenAI } from "@langchain/openai";

export const llm = new ChatOpenAI({
  model: process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-5.5",
  apiKey: process.env.OPENROUTER_API_KEY || "missing",
  temperature: 0.5,
  maxRetries: 1,
  maxTokens: 4000,
  configuration: {
    baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  },
});
