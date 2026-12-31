import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getTotal, getBreakdown, getCategoryTotal, getBudgetStatus, addExpense } from "./data.js";

function logged(name, fn) {
  return async (input) => {
    console.log(`[tool] ${name} called with ${JSON.stringify(input)}`);
    const result = fn(input);
    console.log(`[tool] ${name} result: ${JSON.stringify(result)}`);
    return JSON.stringify(result);
  };
}

const getTotalExpenses = tool(
  logged("get_total_expenses", () => ({ totalExpenses: getTotal(), currency: "INR" })),
  {
    name: "get_total_expenses",
    description: "Get the total amount spent this month across all categories, in INR.",
    schema: z.object({}),
  }
);

const getCategoryExpenses = tool(
  logged("get_category_expenses", ({ category }) => getCategoryTotal(category)),
  {
    name: "get_category_expenses",
    description:
      "Get the total spent in ONE category this month (for example food, travel, shopping, entertainment, utilities). Returns a not-found result if the category has no recorded expenses.",
    schema: z.object({
      category: z.string().describe("The spending category, e.g. 'food'"),
    }),
  }
);

const getExpenseBreakdown = tool(
  logged("get_expense_breakdown", () => getBreakdown()),
  {
    name: "get_expense_breakdown",
    description:
      "Get spending grouped by category, sorted from highest to lowest, with each category's share of the total and the highest category. Use for questions about where money is going or how to reduce expenses.",
    schema: z.object({}),
  }
);

const getBudgetStatusTool = tool(
  logged("get_budget_status", ({ proposedSpend }) => getBudgetStatus(proposedSpend)),
  {
    name: "get_budget_status",
    description:
      "Get the monthly budget, total spent and remaining balance. If the user asks whether they can afford an additional amount, pass it as proposedSpend and read fitsInBudget and exceedsBudgetBy from the result instead of calculating yourself.",
    schema: z.object({
      proposedSpend: z.number().positive().optional().describe("Optional extra amount in INR the user is considering spending"),
    }),
  }
);

const addExpenseTool = tool(
  logged("add_expense", ({ category, amount, userConfirmed }) => {
    if (!userConfirmed) {
      return { added: false, message: "Not added: the user has not explicitly authorized this change." };
    }
    const entry = addExpense(category, amount);
    return {
      added: true,
      expense: entry,
      newTotal: getTotal(),
      note: "This change is held in memory only and resets when the server restarts.",
    };
  }),
  {
    name: "add_expense",
    description:
      "Record a new expense in memory. Only use when the user explicitly instructs you to add or record an expense. Set userConfirmed to true only if the user's message clearly asks to add this specific expense; never for hypothetical questions.",
    schema: z.object({
      category: z.string().min(1).describe("Expense category"),
      amount: z.number().positive().describe("Amount in INR, must be positive"),
      userConfirmed: z.boolean().describe("True only if the user explicitly asked to add this expense"),
    }),
  }
);

export const expenseTools = [
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatusTool,
  addExpenseTool,
];
