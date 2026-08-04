import PDFDocument from 'pdfkit';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { summarizeTransactions } from '../services/financeAnalyzer.js';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
};

export const getMonthlyReport = async (req, res) => {
  try {
    const now = new Date();
    const year = req.query.year ? parseInt(req.query.year) : now.getFullYear();
    const month = req.query.month ? parseInt(req.query.month) - 1 : now.getMonth();

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      userId: req.userId,
      transactionDate: { $gte: startDate, $lte: endDate }
    }).sort({ transactionDate: -1 });

    const budget = await Budget.findOne({ userId: req.userId });
    const summary = summarizeTransactions({ transactions, budget });

    if (req.query.format === 'pdf') {
      const doc = new PDFDocument({ margin: 50 });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Finance_Report_${year}_${month + 1}.pdf`);
      doc.pipe(res);

      doc.fontSize(24).fillColor('#4f46e5').text('Financial Strategy Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).fillColor('#64748b').text(`Period: ${startDate.toDateString()} to ${endDate.toDateString()}`, { align: 'center' });
      doc.moveDown(2);

      doc.fontSize(16).fillColor('#0f172a').text('Monthly Overview', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#334155');
      doc.text(`Total Income: ${formatCurrency(summary.totalIncome)}`);
      doc.text(`Total Expense: ${formatCurrency(summary.totalExpense)}`);
      doc.text(`Net Savings: ${formatCurrency(summary.savings)}`);
      doc.moveDown(2);

      doc.fontSize(16).fillColor('#0f172a').text('Transaction Ledger', { underline: true });
      doc.moveDown(0.5);

      transactions.slice(0, 40).forEach(t => {
        const dateStr = new Date(t.transactionDate).toLocaleDateString();
        const amountStr = `${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}`;
        doc.fontSize(10).fillColor(t.type === 'income' ? '#10b981' : '#f43f5e')
           .text(`${dateStr}  |  ${t.category.padEnd(15)}  |  ${amountStr.padStart(10)}  |  ${t.title}`);
      });

      doc.end();
      return;
    }

    res.status(200).json({
      success: true,
      data: { period: { year, month: month + 1 }, ...summary, transactions }
    });
  } catch (error) {
    console.error('Report Generation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
