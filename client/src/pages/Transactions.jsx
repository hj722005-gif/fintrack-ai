import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTransactions,
  removeTransactionById,
  saveTransaction
} from '../redux/slices/transactionSlice';
import { categories, formatCurrency, formatDate, paymentMethods } from '../utils/format';

const emptyForm = {
  type: 'expense',
  title: '',
  amount: '',
  category: 'Food',
  paymentMethod: 'upi',
  description: '',
  transactionDate: new Date().toISOString().slice(0, 10)
};

function Transactions() {
  const dispatch = useDispatch();
  const { transactions, pagination, loading, error } = useSelector((state) => state.transactions);
  const txList = Array.isArray(transactions) ? transactions : (transactions?.data || []);
  const safePagination = pagination?.page ? pagination : (transactions?.pagination || { page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', type: '', category: '', sort: '-transactionDate', page: 1 });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const query = useMemo(() => ({ ...filters, limit: 10 }), [filters]);

  useEffect(() => {
    dispatch(fetchTransactions(query));
  }, [dispatch, query]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      ...item,
      transactionDate: new Date(item.transactionDate).toISOString().slice(0, 10)
    });
    setShowForm(true);
  };

  const submitForm = async (e) => {
    e.preventDefault();
    const result = await dispatch(saveTransaction({ id: editingId, data: form }));
    if (saveTransaction.fulfilled.match(result)) {
      setMessage({ text: `Transaction ${editingId ? 'updated' : 'saved'} successfully`, type: 'success' });
      setShowForm(false);
      dispatch(fetchTransactions(query));
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await dispatch(removeTransactionById(id));
      dispatch(fetchTransactions(query));
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ledger</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-[10px] mt-1">Transaction History & Management</p>
        </div>
        <button 
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
        >
          + Add Transaction
        </button>
      </div>

      <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-6 rounded-[2rem] shadow-sm">
        <div className="grid gap-4 md:grid-cols-5">
          <input 
            name="search" placeholder="Search title..." value={filters.search} onChange={handleFilterChange}
            className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
          <select name="type" value={filters.type} onChange={handleFilterChange} className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm outline-none">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select name="category" value={filters.category} onChange={handleFilterChange} className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm outline-none">
            <option value="">All Categories</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select name="sort" value={filters.sort} onChange={handleFilterChange} className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm outline-none">
            <option value="-transactionDate">Latest</option>
            <option value="transactionDate">Oldest</option>
            <option value="-amount">Highest Amount</option>
            <option value="amount">Lowest Amount</option>
          </select>
          <button onClick={() => setFilters({ search: '', type: '', category: '', sort: '-transactionDate', page: 1 })} className="text-indigo-600 font-bold text-xs uppercase tracking-widest hover:text-indigo-700">
            Reset Filters
          </button>
        </div>
      </section>

      {(error || message.text) && (
        <div className={`p-4 rounded-2xl border text-sm font-bold text-center animate-in fade-in duration-300 ${
          error || message.type === 'error' ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-emerald-50 border-emerald-100 text-emerald-600'
        }`}>
          {error || message.text}
        </div>
      )}

      <section className="bg-white/60 backdrop-blur-xl border border-white/40 rounded-[2rem] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/50 text-slate-400 font-black uppercase tracking-widest text-[10px]">
              <tr>
                <th className="px-6 py-4 text-center w-16">#</th>
                <th className="px-6 py-4">Transaction</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="px-6 py-10 text-center text-slate-400 italic">Synchronizing ledger...</td></tr>
              ) : txList.length > 0 ? (
                txList.map((item, idx) => (
                  <tr key={item._id} className="hover:bg-white/80 transition-colors group">
                    <td className="px-6 py-4 text-slate-300 font-medium text-center">{(safePagination.page - 1) * 10 + idx + 1}</td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{item.title}</p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{item.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase">{item.category}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-medium">{formatDate(item.transactionDate)}</td>
                    <td className="px-6 py-4 uppercase text-[10px] font-bold text-slate-400">{item.paymentMethod}</td>
                    <td className={`px-6 py-4 text-right font-black ${item.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(item)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg">✎</button>
                        <button onClick={() => deleteItem(item._id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg">✕</button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="7" className="px-6 py-10 text-center text-slate-400 italic">No transactions match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-slate-50/30 flex items-center justify-between border-t border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Showing Page {safePagination.page} of {safePagination.totalPages || 1}
        </p>
        <div className="flex gap-2">
          <button 
            disabled={safePagination.page <= 1} 
            onClick={() => setFilters({...filters, page: filters.page - 1})}
            className="px-4 py-2 text-xs font-bold bg-white rounded-xl shadow-sm border border-slate-100 disabled:opacity-30"
          >
            Previous
          </button>
          <button 
            disabled={safePagination.page >= safePagination.totalPages} 
            onClick={() => setFilters({...filters, page: filters.page + 1})}
            className="px-4 py-2 text-xs font-bold bg-white rounded-xl shadow-sm border border-slate-100 disabled:opacity-30"
          >
            Next
          </button>
        </div>
      </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-800">{editingId ? 'Edit Entry' : 'New Transaction'}</h2>
              <button onClick={() => setShowForm(false)} className="text-slate-300 hover:text-slate-600 text-2xl">×</button>
            </div>
            <form onSubmit={submitForm} className="p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Type</label>
                  <select name="type" value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none">
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Amount</label>
                  <input type="number" name="amount" required value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Title</label>
                <input name="title" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Category</label>
                  <select name="category" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none">
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Method</label>
                  <select name="paymentMethod" value={form.paymentMethod} onChange={(e) => setForm({...form, paymentMethod: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none">
                    {paymentMethods.map(pm => <option key={pm} value={pm}>{pm.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Date</label>
                <input type="date" name="transactionDate" value={form.transactionDate} onChange={(e) => setForm({...form, transactionDate: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Notes</label>
                <textarea name="description" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full bg-slate-50 rounded-xl px-4 py-3 text-sm outline-none h-24 resize-none" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]">
                {loading ? 'Processing...' : editingId ? 'Update Masterpiece' : 'Save Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
