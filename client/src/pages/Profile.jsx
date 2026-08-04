import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfileThunk } from '../redux/slices/authSlice';
import { changePassword, getAccountStats } from '../services/authService';
import { formatCurrency } from '../utils/format';

function Profile() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [stats, setStats] = useState({ transactionsCount: 0, totalIncome: 0, totalExpense: 0, savings: 0 });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '' });
    }
    
    const fetchStats = async () => {
      try {
        const response = await getAccountStats();
        if (response.data && response.data.data) {
          setStats(response.data.data);
        }
      } catch (err) {
        console.error("Failed to load account statistics");
      }
    };
    
    fetchStats();
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dispatch(updateProfileThunk(profile)).unwrap();
      setMessage({ text: 'Identity updated successfully.', type: 'success' });
    } catch (err) {
      setMessage({ text: err || 'Failed to update profile.', type: 'error' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMessage({ text: 'Security credentials locked and updated.', type: 'success' });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || err.message || 'Failed to change password.', type: 'error' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    }
  };

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-700">
      <header>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight italic">Account <span className="text-indigo-600">Settings</span></h1>
        <p className="text-slate-500 font-medium uppercase tracking-[0.2em] text-[10px] mt-1">Identity & Security Management</p>
      </header>

      {message.text && (
        <div className={`p-4 rounded-2xl border text-sm font-bold text-center animate-in zoom-in duration-300 shadow-sm ${
          message.type === 'error' ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-emerald-50 border-emerald-100 text-emerald-600'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-8">
          <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50">
            <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Personal Details</h3>
            <form onSubmit={saveProfile} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    type="text" 
                    required 
                    value={profile.name} 
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    type="email" 
                    required 
                    value={profile.email} 
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-slate-200 transition-all active:scale-95 disabled:opacity-50 text-sm tracking-wide"
                >
                  {loading ? 'Saving...' : 'Update Identity'}
                </button>
              </div>
            </form>
          </section>

          <section className="bg-white/60 backdrop-blur-xl border border-white/40 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50">
            <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Security Vault</h3>
            <form onSubmit={savePassword} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                  <input 
                    type="password" 
                    required 
                    value={passwords.currentPassword} 
                    onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-rose-500/10 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                  <input 
                    type="password" 
                    required 
                    minLength={6}
                    value={passwords.newPassword} 
                    onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-indigo-100 transition-all active:scale-95 disabled:opacity-50 text-sm tracking-wide"
                >
                  {loading ? 'Securing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </section>
        </div>

        <section className="bg-gradient-to-b from-slate-900 to-slate-800 p-8 rounded-[2.5rem] shadow-2xl h-fit border border-slate-700 relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl group-hover:scale-150 transition-all duration-700"></div>
          
          <div className="relative z-10">
            <h3 className="text-lg font-bold text-white mb-8 italic">Lifetime <span className="text-indigo-400">Metrics</span></h3>
            
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Transactions</span>
                <span className="text-xl font-black text-white">{stats.transactionsCount || 0}</span>
              </div>
              
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Income</span>
                <span className="text-xl font-black text-emerald-400">{formatCurrency(stats.totalIncome || 0)}</span>
              </div>
              
              <div className="flex justify-between items-center border-b border-slate-700/50 pb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Expenses</span>
                <span className="text-xl font-black text-rose-400">{formatCurrency(stats.totalExpense || 0)}</span>
              </div>
              
              <div className="flex justify-between items-center pt-2">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Net Savings</span>
                <span className="text-2xl font-black text-indigo-400">{formatCurrency(stats.savings || 0)}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;
