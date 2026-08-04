import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../services/dashboardService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell 
} from 'recharts';
import SummaryCard from '../components/dashboard/SummaryCard';
import { formatCurrency, formatDate } from '../utils/format';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [dates, setDates] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const loadReportData = async () => {
      try {
        setLoading(true);
        const response = await getDashboardSummary();
        setReport(response.data?.data || response.data);
        setError(null);
      } catch (err) {
        setError(err.message || "Failed to compile financial intelligence metrics");
      } finally {
        setLoading(false);
      }
    };

    loadReportData();
  }, [dates]);

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-700">
      <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Intelligence Report</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-[10px] mt-1">Deep-dive financial analytics</p>
        </div>

        <div className="flex items-center gap-3 bg-white/50 backdrop-blur-md p-2 rounded-2xl border border-white/40 shadow-sm">
          <input 
            type="date" 
            value={dates.startDate} 
            onChange={(e) => setDates({ ...dates, startDate: e.target.value })}
            className="bg-transparent text-xs font-bold text-slate-600 outline-none px-2"
          />
          <span className="text-slate-300 text-xs">—</span>
          <input 
            type="date" 
            value={dates.endDate} 
            onChange={(e) => setDates({ ...dates, endDate: e.target.value })}
            className="bg-transparent text-xs font-bold text-slate-600 outline-none px-2"
          />
        </div>
      </header>

      {loading && (
        <div className="flex h-64 items-center justify-center italic text-slate-400 text-sm animate-pulse">
          Generating financial insights...
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-500 text-xs font-bold text-center">
          {error}
        </div>
      )}

      {report && !loading && (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-4">
            <SummaryCard title="Total Inflow" value={report.totalIncome} type="income" />
            <SummaryCard title="Total Outflow" value={report.totalExpense} type="expense" />
            <SummaryCard title="Net Savings" value={report.savings} type="savings" />
            <SummaryCard title="Unspent Balance" value={report.remaining} type="budget" />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <section className="rounded-[2.5rem] border border-white/40 bg-white/60 backdrop-blur-xl p-8 shadow-xl shadow-slate-200/50 xl:col-span-2">
              <h3 className="text-lg font-bold text-slate-800 mb-6 italic">Category <span className="text-indigo-600">Breakdown</span></h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.categoryBreakdown} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} width={80} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="amount" radius={[0, 10, 10, 0]} barSize={20}>
                      {report.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-[2.5rem] border border-white/40 bg-white/60 backdrop-blur-xl p-8 shadow-xl shadow-slate-200/50">
              <h3 className="text-lg font-bold text-slate-800 mb-6 italic">Period <span className="text-indigo-600">History</span></h3>
              <div className="max-h-72 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {report.transactions?.length > 0 ? (
                  report.transactions.map((tx) => (
                    <div key={tx._id} className="flex justify-between items-center group">
                      <div>
                        <p className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors line-clamp-1">{tx.title}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                          {tx.category} • {formatDate(tx.transactionDate)}
                        </p>
                      </div>
                      <p className={`text-sm font-black ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-slate-400 text-xs italic py-10">No transactions for this period.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
