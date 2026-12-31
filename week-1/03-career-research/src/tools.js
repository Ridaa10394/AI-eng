import { tool } from "@langchain/core/tools";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";

const tavily = new TavilySearch({
  maxResults: 5,
  topic: "general",
  searchDepth: "basic",
});

export const jobMarketSearch = tool(
  async ({ query }) => {
    try {
      const result = await tavily.invoke({ query });
      return typeof result === "string" ? result : JSON.stringify(result);
    } catch (err) {
      console.error("Search failed:", err.message);
      return "SEARCH_FAILED: the search service returned an error. No results are available for this query.";
    }
  },
  {
    name: "job_market_search",
    description:
      "Search the web for current job postings, hiring trends and skill requirements for a role and location. Returns results with titles, URLs and content snippets.",
    schema: z.object({
      query: z.string().describe("A focused web search query, e.g. 'Backend Developer fresher job requirements India 2026'"),
    }),
  }
);
