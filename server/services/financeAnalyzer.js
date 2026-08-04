const currency = value => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
};

export const getMonthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
  return { start, end };
};

export const summarizeTransactions = (transactions = [], budget = null) => {
  const incomeTransactions = transactions.filter(t => t.type === 'income');
  const expenseTransactions = transactions.filter(t => t.type === 'expense');

  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpense;

  const monthlyBudget = budget?.monthlyBudget || 0;
  const budgetRemaining = monthlyBudget > 0 ? (monthlyBudget - totalExpense) : savings;

  const categoryMap = expenseTransactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(categoryMap)
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount);

  const trendMap = transactions.reduce((acc, t) => {
    const month = new Date(t.transactionDate).toISOString().substring(0, 7);
    if (!acc[month]) acc[month] = { month, income: 0, expense: 0 };
    if (t.type === 'income') acc[month].income += t.amount;
    else acc[month].expense += t.amount;
    return acc;
  }, {});

  const monthlyTrend = Object.values(trendMap).sort((a, b) => a.month.localeCompare(b.month));

  return {
    totalIncome, totalExpense, savings, budgetRemaining, monthlyBudget,
    categoryBreakdown, monthlyTrend, recentTransactions: transactions.slice(0, 5)
  };
};

export const analyzeFinance = ({ transactions = [], budget = null }) => {
  const summary = summarizeTransactions(transactions, budget);
  const insights = [];
  const recommendations = [];

  if (transactions.length === 0) {
    return { ...summary, insights: [], recommendations: [], predictedExpense: 0, confidence: 0 };
  }

  if (summary.categoryBreakdown.length > 0) {
    const top = summary.categoryBreakdown[0];
    insights.push(`\uD83D\uDD0D Spending Focus: A significant portion of your cash flow is going toward ${top.name} (${currency(top.amount)}). Ensure this aligns with your core goals.`);
    recommendations.push(`\uD83D\uDCA1 Strategy: Try reducing ${top.name} spending by 10% this month to save an estimated ${currency(top.amount * 0.1)}.`);
  }

  if (summary.monthlyBudget > 0) {
    const ratio = summary.totalExpense / summary.monthlyBudget;
    if (ratio >= 1) insights.push('\uD83D\uDEA8 Budget breached! You have spent more than your total monthly limit.');
    else if (ratio > 0.8) insights.push('\u26A0\uFE0F Nearing limit: You have consumed over 80% of your total budget. Proceed with caution.');
    else insights.push(`\u2705 Budget on track: You have utilized ${Math.round(ratio * 100)}% of your available funds.`);
  }

  if (budget?.categoryBudgets) {
    budget.categoryBudgets.forEach(catBudget => {
      const actual = summary.categoryBreakdown.find(c => c.name === catBudget.category)?.amount || 0;
      if (actual > catBudget.limit) {
        insights.push(`\uD83D\uDEA9 Action Required: You exceeded your ${catBudget.category} allocation by ${currency(actual - catBudget.limit)}. Pause non-essential spending here.`);
      }
    });
  }

  if (summary.savings < 0) {
    insights.push(`\uD83D\uDCC9 Imbalance Warning: Your expenses are currently exceeding your income by ${currency(Math.abs(summary.savings))}.`);
  } else {
    insights.push(`\uD83D\uDCB0 Momentum Maintained: You are currently sitting on a positive net growth of ${currency(summary.savings)}.`);
  }

  const monthlyExpenses = summary.monthlyTrend.map(m => m.expense);
  const avgExpense = monthlyExpenses.length > 0 
    ? (monthlyExpenses.reduce((a, b) => a + b, 0) / monthlyExpenses.length) 
    : summary.totalExpense;
  const predictedExpense = Math.round(avgExpense * 1.05);

  let confidence = 55 + (transactions.length * 2);
  confidence = Math.min(Math.max(confidence, 55), 95);

  return { ...summary, insights, recommendations, predictedExpense, confidence };
};
