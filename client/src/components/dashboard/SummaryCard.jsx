import React from 'react';
import { formatCurrency } from '../../utils/format';

function SummaryCard({ title, value, type = 'slate' }) {
  const config = {
    income: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-500', icon: '\u2191', label: 'Total Revenue' },
    expense: { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-500', icon: '\u2193', label: 'Total Spend' },
    budget: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-500', icon: '\u2299', label: 'Available' },
    savings: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', text: 'text-indigo-500', icon: '\u25C8', label: 'Net Growth' },
    slate: { bg: 'bg-slate-500/10', border: 'border-slate-500/20', text: 'text-slate-500', icon: '\u2022', label: 'Balance' }
  };
  const current = config[type] || config.slate;

  return (
    <div className={`relative overflow-hidden group p-6 rounded-[2rem] border backdrop-blur-xl transition-all duration-500 hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-1 ${current.bg} ${current.border}`}>
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-20 blur-3xl transition-all duration-700 group-hover:scale-150 ${current.bg.replace('/10', '/40')}`} />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-600 transition-colors">{title}</p>
          <span className={`text-lg font-black ${current.text} opacity-50 group-hover:opacity-100 transition-opacity`}>{current.icon}</span>
        </div>
        <div className="mt-4 flex items-baseline gap-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
            {typeof value === 'number' ? formatCurrency(value) : value || formatCurrency(0)}
          </h2>
        </div>
        <p className="mt-2 text-[10px] font-bold text-slate-400 italic">{current.label}</p>
      </div>
    </div>
  );
}

export default SummaryCard;
