export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

export const monthlyBudget = 20000;

const normalize = (text) => text.toLowerCase().trim();

export function getTotal() {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getBreakdown() {
  const totals = {};
  for (const e of expenses) {
    totals[e.category] = (totals[e.category] ?? 0) + e.amount;
  }
  const total = getTotal();
  const categories = Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentOfTotal: Math.round((amount / total) * 1000) / 10,
    }))
    .sort((a, b) => b.amount - a.amount);
  return { categories, total, highestCategory: categories[0]?.category ?? null };
}

export function getCategoryTotal(category) {
  const key = normalize(category);
  const matching = expenses.filter((e) => e.category === key);
  if (matching.length === 0) {
    return {
      found: false,
      message: `No expenses are recorded for the category "${category}".`,
      recordedCategories: [...new Set(expenses.map((e) => e.category))],
    };
  }
  return {
    found: true,
    category: key,
    amount: matching.reduce((sum, e) => sum + e.amount, 0),
    transactions: matching.length,
  };
}

export function getBudgetStatus(proposedSpend) {
  const total = getTotal();
  const remaining = monthlyBudget - total;
  const status = { monthlyBudget, totalSpent: total, remaining, overBudget: remaining < 0 };
  if (proposedSpend !== undefined) {
    const remainingAfter = remaining - proposedSpend;
    status.proposedSpend = proposedSpend;
    status.fitsInBudget = remainingAfter >= 0;
    status.remainingAfterProposedSpend = remainingAfter;
    status.exceedsBudgetBy = remainingAfter < 0 ? -remainingAfter : 0;
  }
  return status;
}

export function addExpense(category, amount) {
  const entry = {
    id: Math.max(0, ...expenses.map((e) => e.id)) + 1,
    category: normalize(category),
    amount,
  };
  expenses.push(entry);
  return entry;
}
