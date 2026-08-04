import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../redux/slices/authSlice';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [localError, setLocalError] = useState('');
  const { loading, error: authError } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (localError) setLocalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(formData));
    if (loginUser.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 selection:bg-indigo-500/30">
      <div className="bg-slate-900/40 backdrop-blur-2xl border border-slate-800/50 p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl shadow-indigo-500/10">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-black text-white italic tracking-tighter">
            Fin<span className="text-indigo-500">Track</span>
          </h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-bold mt-2">
            Intelligent Wealth Management
          </p>
        </header>

        {(localError || authError) && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium text-center">
            {localError || authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 outline-none placeholder:text-slate-600"
              placeholder="e.g., name@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 outline-none placeholder:text-slate-600"
              placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/20 transition-all duration-300 active:scale-[0.98] mt-4">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                Logging in...
              </span>
            ) : 'Login to Dashboard'}
          </button>
        </form>
        <footer className="mt-8 text-center">
          <p className="text-slate-500 text-xs">
            New to the platform?{' '}
            <Link to="/signup" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">Create Account</Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default Login;
