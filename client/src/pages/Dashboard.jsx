import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend
} from 'recharts';
import SummaryCard from '../components/dashboard/SummaryCard';
import { getDashboardSummary } from '../services/dashboardService';
import { formatCurrency } from '../utils/format';

const COLORS = ['#2563eb', '#059669', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const data = await getDashboardSummary();
        setSummary(data?.data?.data || data?.data || data); 
      } catch (err) {
        setError(err.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin"></div>
        <div className="mt-4 text-slate-400 font-medium animate-pulse text-center">Analysing Assets...</div>
      </div>
    </div>
  );

  if (error) return (
    <div className="p-8 bg-rose-50 border border-rose-100 rounded-3xl text-rose-600 text-center">
      <p className="font-bold">System Alert</p>
      <p className="text-sm opacity-80">{error}</p>
    </div>
  );

  return (
    <div className="space-y-10 pb-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">
            Wealth<span className="text-indigo-600">Intelligence</span>
          </h1>
          <p className="text-slate-500 font-medium mt-1 uppercase tracking-[0.2em] text-[10px]">
            Masterpiece Edition • Real-time Overview
          </p>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net Worth Balance</p>
          <p className="text-2xl font-black text-indigo-600">
            {formatCurrency(summary?.savings || 0)}
          </p>
        </div>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title="Monthly Income" value={summary?.totalIncome} type="income" />
        <SummaryCard title="Monthly Expenses" value={summary?.totalExpense} type="expense" />
        <SummaryCard title="Remaining Budget" value={summary?.budgetRemaining} type="budget" />
        <SummaryCard title="Total Savings" value={summary?.savings} type="savings" />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2 bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2rem] shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-800">Expense Trajectory</h3>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-full uppercase">Last 6 Months</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary?.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="#6366f1" 
                  strokeWidth={4} 
                  dot={{ r: 6, fill: '#6366f1', strokeWidth: 3, stroke: '#fff' }}
                  activeDot={{ r: 10, shadow: '0 0 20px rgba(99, 102, 241, 0.4)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-8">Asset Allocation</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={summary?.categoryBreakdown} 
                  innerRadius={70} 
                  outerRadius={90} 
                  paddingAngle={8} 
                  dataKey="amount"
                  stroke="none"
                >
                  {summary?.categoryBreakdown?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2 bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2rem] shadow-xl shadow-slate-200/50">
          <h3 className="text-lg font-bold text-slate-800 mb-8">Cash Flow Analysis</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} barSize={20} />
                <Bar dataKey="expense" fill="#f43f5e" radius={[8, 8, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2rem] shadow-xl shadow-slate-200/50">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Live Feed</h3>
          <div className="space-y-4">
            {summary?.recentTransactions?.length > 0 ? (
              summary.recentTransactions.map((tx) => (
                <div key={tx._id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/80 transition-all duration-300 group cursor-default">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${tx.type === 'income' ? 'bg-emerald-400' : 'bg-rose-400'}`}></div>
                    <div>
                      <p className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{tx.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{tx.category}</p>
                    </div>
                  </div>
                  <p className={`text-sm font-black ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 text-sm py-10 italic">No recent activity found.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
