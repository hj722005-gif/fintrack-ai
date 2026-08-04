import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBudget, saveBudget } from '../redux/slices/budgetSlice';
import { getDashboardSummary } from '../services/dashboardService';
import { categories, formatCurrency } from '../utils/format';

function Budget() {
  const dispatch = useDispatch();
  const { monthlyBudget: storedBudget, categories: storedCategories, loading, error } = useSelector((state) => state.budget);
  
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [categoryBudgets, setCategoryBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    dispatch(fetchBudget());
    const loadSummary = async () => {
      try {
        const res = await getDashboardSummary();
        setSummary(res.data?.data || res.data);
      } catch (err) {
        console.error("Summary load failed", err);
      }
    };
    loadSummary();
  }, [dispatch]);

  useEffect(() => {
    setMonthlyBudget(storedBudget || 0);
    setCategoryBudgets(storedCategories || []);
  }, [storedBudget, storedCategories]);

  const addCategory = () => {
    setCategoryBudgets([...categoryBudgets, { category: 'Food', limit: 0 }]);
  };

  const updateCategory = (index, field, value) => {
    const updated = [...categoryBudgets];
    updated[index][field] = field === 'limit' ? Number(value) : value;
    setCategoryBudgets(updated);
  };

  const removeCategory = (index) => {
    setCategoryBudgets(categoryBudgets.filter((_, i) => i !== index));
  };

  const save = async (e) => {
    e.preventDefault();
    const result = await dispatch(saveBudget({ monthlyBudget, categoryBudgets }));
    if (saveBudget.fulfilled.match(result)) {
      setMessage({ text: 'Budget Masterpiece Saved!', type: 'success' });
      const res = await getDashboardSummary();
      setSummary(res.data?.data || res.data);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  const totalExpense = summary?.totalExpense || 0;
  const remaining = monthlyBudget - totalExpense;
  const usedPercent = Math.min((totalExpense / (monthlyBudget || 1)) * 100, 100);

  return (
    <div className="space-y-8 pb-10">
      <header>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">Budgeting<span className="text-indigo-600">Strategy</span></h1>
        <p className="text-slate-500 font-medium uppercase tracking-[0.2em] text-[10px] mt-1">Define limits • Maximize savings</p>
      </header>

      {(message.text || error) && (
        <div className={`p-4 rounded-2xl border text-sm font-bold text-center animate-in fade-in zoom-in duration-300 ${
          error ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-emerald-50 border-emerald-100 text-emerald-600'
        }`}>
          {error || message.text}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-3">
        <section className="xl:col-span-2 bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50">
          <form onSubmit={save} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total Monthly Budget Cap</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input 
                  type="number" 
                  value={monthlyBudget} 
                  onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                  className="w-full bg-slate-50 border-none rounded-2xl pl-10 pr-6 py-4 text-xl font-black text-slate-800 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                />
              </div>
            </div>

            <hr className="border-slate-100" />

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800">Category Allocations</h3>
                <button type="button" onClick={addCategory} className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700">+ Add Category</button>
              </div>

              <div className="space-y-4">
                {categoryBudgets.map((cat, i) => {
                  const spent = summary?.categoryBreakdown?.find(c => c.name === cat.category)?.amount || 0;
                  const catPercent = Math.min((spent / (cat.limit || 1)) * 100, 100);
                  
                  return (
                    <div key={i} className="p-5 rounded-3xl bg-slate-50/50 border border-slate-100 group transition-all hover:bg-white hover:shadow-md">
                      <div className="grid gap-4 md:grid-cols-2 mb-3">
                        <select 
                          value={cat.category} 
                          onChange={(e) => updateCategory(i, 'category', e.target.value)}
                          className="bg-transparent font-bold text-slate-700 outline-none"
                        >
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <div className="flex items-center gap-3">
                          <input 
                            type="number" 
                            value={cat.limit} 
                            onChange={(e) => updateCategory(i, 'limit', e.target.value)}
                            className="w-full bg-white border-none rounded-xl px-3 py-1 text-sm font-bold text-right outline-none shadow-sm"
                          />
                          <button type="button" onClick={() => removeCategory(i)} className="text-rose-300 hover:text-rose-500 transition-colors">✕</button>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${catPercent >= 100 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                          style={{ width: `${catPercent}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                        Spent {formatCurrency(spent)} of {formatCurrency(cat.limit)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'Analyzing Strategy...' : 'Save Budget Configuration'}
            </button>
          </form>
        </section>

        <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 h-fit">
          <h3 className="text-lg font-bold text-slate-800 mb-6 italic">Monthly <span className="text-indigo-600">Pulse</span></h3>
          
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Utilized</p>
                <p className="text-2xl font-black text-slate-800">{formatCurrency(totalExpense)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Remaining</p>
                <p className={`text-2xl font-black ${remaining < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {formatCurrency(remaining)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${usedPercent >= 100 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                  style={{ width: `${usedPercent}%` }}
                />
              </div>
              <p className="text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">{Math.round(usedPercent)}% Exhausted</p>
            </div>

            {remaining < 0 && (
              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-rose-500 text-xs font-bold flex gap-2 items-center animate-pulse">
                <span>⚠️</span> Overspending detected. Consider adjusting limits.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Budget;
