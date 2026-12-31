import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { lookupUniversityInformation } from "./data.js";

export const getUniversityInformation = tool(
  async ({ topic }) => {
    console.log(`[tool] get_university_information called with topic="${topic}"`);
    const result = lookupUniversityInformation(topic);
    console.log(`[tool] result: ${result.found ? `${result.results.length} match(es)` : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Look up official university information for ONE topic. Valid topics: attendance, examination, fees, library, assignments, scholarship. Call it once per topic; for a question that spans several topics, call it several times. Returns the matching policy or a not-found result.",
    schema: z.object({
      topic: z.string().describe("A single topic such as 'attendance', 'fees', 'examination', 'library', 'assignments' or 'scholarship'"),
    }),
  }
);
