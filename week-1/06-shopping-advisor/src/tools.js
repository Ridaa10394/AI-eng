import { tool } from "@langchain/core/tools";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import { findProducts, filterProducts, checkStock, calculateCartTotal } from "./data.js";

function logged(name, fn) {
  return async (input) => {
    console.log(`[tool] ${name} called with ${JSON.stringify(input)}`);
    const result = await fn(input);
    const text = typeof result === "string" ? result : JSON.stringify(result);
    console.log(`[tool] ${name} returned ${text.length} characters`);
    return text;
  };
}

const searchProduct = tool(
  logged("search_product", ({ productName }) => findProducts(productName)),
  {
    name: "search_product",
    description:
      "Look up a product in OUR STORE catalogue by name and get its price, stock and specifications. Use for any question about our store's products or prices.",
    schema: z.object({
      productName: z.string().describe("Product name, e.g. 'MacBook Air'"),
    }),
  }
);

const filterProductsTool = tool(
  logged("filter_products", (input) => filterProducts(input)),
  {
    name: "filter_products",
    description:
      "List OUR STORE products in a category, optionally limited by an inclusive maximum price (INR) and a minimum RAM in GB. Results include stock so unavailable items can be identified.",
    schema: z.object({
      category: z.string().describe("Product category, e.g. 'laptop' or 'accessories'"),
      maxPrice: z.number().positive().optional().describe("Inclusive maximum price in INR"),
      minRamGB: z.number().positive().optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  }
);

const checkStockTool = tool(
  logged("check_stock", ({ productName }) => checkStock(productName)),
  {
    name: "check_stock",
    description: "Check whether a product in OUR STORE is currently available and how many units are in stock.",
    schema: z.object({
      productName: z.string().describe("Product name, e.g. 'Dell Inspiron'"),
    }),
  }
);

const calculateCartTotalTool = tool(
  logged("calculate_cart_total", ({ productNames, budget }) => calculateCartTotal(productNames, budget)),
  {
    name: "calculate_cart_total",
    description:
      "Calculate the combined store price of several selected products and optionally check it against a budget in INR. Use instead of adding prices yourself.",
    schema: z.object({
      productNames: z.array(z.string()).min(1).describe("Exact store product names to add together"),
      budget: z.number().positive().optional().describe("Optional total budget in INR"),
    }),
  }
);

const tavily = new TavilySearch({
  maxResults: 5,
  topic: "general",
  searchDepth: "basic",
});

const webSearch = tool(
  logged("web_search", async ({ query }) => {
    try {
      const result = await tavily.invoke({ query });
      return typeof result === "string" ? result : JSON.stringify(result);
    } catch (err) {
      console.error("Web search failed:", err.message);
      return "SEARCH_FAILED: the search service returned an error. No external results are available.";
    }
  }),
  {
    name: "web_search",
    description:
      "Search the web for EXTERNAL prices, specifications or market information. Use only when the user asks for current market research, online prices or an explicit comparison with other sellers. Never use it for routine lookups of our store's products.",
    schema: z.object({
      query: z.string().describe("A focused web search query, e.g. 'ASUS Vivobook 16GB price India'"),
    }),
  }
);

export const shoppingTools = [
  searchProduct,
  filterProductsTool,
  checkStockTool,
  calculateCartTotalTool,
  webSearch,
];
