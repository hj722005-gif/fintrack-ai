import OpenAI from 'openai';
import { analyzeFinance } from './financeAnalyzer.js';

const hasOpenAIKey = () => {
  const key = process.env.OPENAI_API_KEY;
  return key && key.trim() !== '' && key !== 'your_openai_api_key_here';
};

export const generateAIInsights = async ({ transactions, budget }) => {
  const analysis = analyzeFinance({ transactions, budget });
  const localInsights = [...analysis.insights, ...analysis.recommendations].slice(0, 8);

  if (!hasOpenAIKey()) {
    return { provider: 'heuristic', insights: localInsights };
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const prompt = `
      Analyze this financial data and provide 3-5 short, actionable insights or warnings for the user. 
      Keep them conversational, precise, and under 2 sentences each. Do not use markdown lists.
      CRITICAL: Always format monetary values in Indian Rupees using the \u20B9 symbol (e.g., \u20B95,000).
      Data: ${JSON.stringify({
        totalIncome: analysis.totalIncome,
        totalExpense: analysis.totalExpense,
        savings: analysis.savings,
        topCategory: analysis.categoryBreakdown[0] || 'None',
        budgetRemaining: analysis.budgetRemaining
      })}
    `;

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    });

    const aiText = response.choices[0].message.content;
    const aiInsightsArray = aiText.split('\n').filter(line => line.trim().length > 0);

    return { 
      provider: 'openai', 
      insights: aiInsightsArray.length > 0 ? aiInsightsArray : localInsights 
    };
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    return { provider: 'heuristic', insights: localInsights };
  }
};

export const predictExpense = async ({ transactions, budget }) => {
  const analysis = analyzeFinance({ transactions, budget });
  const monthlyCap = budget?.monthlyBudget || Infinity;
  const isRisk = analysis.predictedExpense > monthlyCap && monthlyCap > 0;

  return {
    predictedExpense: analysis.predictedExpense,
    confidence: analysis.confidence,
    budgetRisk: isRisk,
    recommendations: analysis.recommendations
  };
};
