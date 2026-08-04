import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInsights, fetchPrediction } from '../redux/slices/insightSlice';
import { formatCurrency } from '../utils/format';

function Insights() {
  const dispatch = useDispatch();
  const { insights, predictions, provider, loading, error } = useSelector((state) => state.insights);

  useEffect(() => {
    dispatch(fetchInsights());
    dispatch(fetchPrediction());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchInsights());
    dispatch(fetchPrediction());
  };

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-700">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">
            AI <span className="text-indigo-600">Intelligence</span>
          </h1>
          <p className="text-slate-500 font-medium uppercase tracking-[0.2em] text-[10px] mt-1">
            Machine Learning Financial Analysis
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              Analyzing...
            </>
          ) : (
            'Refresh Insights'
          )}
        </button>
      </header>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 text-sm font-bold text-center animate-in zoom-in duration-300">
          {error}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-3">
        <section className="xl:col-span-2 bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-800">Smart Recommendations</h3>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-full uppercase tracking-widest border border-indigo-100">
              Powered by {provider || 'Heuristic'}
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 animate-pulse">Synthesizing data...</p>
            </div>
          ) : insights && insights.length > 0 ? (
            <div className="space-y-4">
              {insights.map((insight, idx) => (
                <div key={idx} className="p-6 rounded-3xl bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600 font-black text-xs">
                      {idx + 1}
                    </div>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed group-hover:text-indigo-900 transition-colors pt-1">
                      {insight}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center bg-slate-50/50 rounded-3xl border border-slate-100 border-dashed">
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Awaiting Data</p>
              <p className="text-slate-400 font-medium text-sm italic mt-1">Add more transactions to generate personalized insights.</p>
            </div>
          )}
        </section>

        <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 h-fit">
          <h3 className="text-lg font-bold text-slate-800 mb-8 italic">Forecast <span className="text-indigo-600">Engine</span></h3>
          
          <div className="space-y-8">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Predicted Expense (Next 30 Days)</p>
              <p className="text-4xl font-black text-slate-900 mt-2 tracking-tighter">
                {predictions?.predictedExpense ? formatCurrency(predictions.predictedExpense) : '$0.00'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-end text-[10px] font-bold uppercase tracking-widest">
                <span className="text-slate-400">AI Confidence Level</span>
                <span className="text-indigo-600 text-lg leading-none">{predictions?.confidence || 0}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                  style={{ width: `${predictions?.confidence || 0}%` }}
                />
              </div>
            </div>

            {predictions?.budgetRisk && (
              <div className="mt-6 p-5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-700 text-xs font-bold flex gap-3 items-start animate-in slide-in-from-bottom-2 shadow-sm">
                <span className="text-base leading-none">⚠️</span> 
                <p>Alert: Your predicted spending trajectory indicates you may exceed your monthly budget cap.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Insights;
