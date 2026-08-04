import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signupUser } from '../redux/slices/authSlice';

function Signup() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [localError, setLocalError] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error: reduxError } = useSelector((state) => state.auth);

  const handleChange = (e) => { setFormData({ ...formData, [e.target.name]: e.target.value }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (formData.password !== formData.confirmPassword) {
      return setLocalError('Passwords do not match!');
    }
    const result = await dispatch(signupUser(formData));
    if (signupUser.fulfilled.match(result)) { navigate('/dashboard'); }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 selection:bg-indigo-500/30">
      <div className="bg-slate-900/40 backdrop-blur-2xl border border-slate-800/50 p-10 rounded-[2.5rem] w-full max-w-md shadow-2xl shadow-indigo-500/10">
        <header className="text-center mb-10">
          <h1 className="text-4xl font-black text-white italic tracking-tighter">Fin<span className="text-indigo-500">Track</span></h1>
          <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-bold mt-2">Create Your Account</p>
        </header>
        {(localError || reduxError) && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium text-center">{localError || reduxError}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-600" placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Email</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-600" placeholder="name@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-600" placeholder="Min 6 characters" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-1">Confirm Password</label>
            <input type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange}
              className="w-full bg-slate-800/40 border border-slate-700/50 text-white rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none placeholder:text-slate-600" placeholder="Re-enter password" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-[0.98] mt-4">
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <footer className="mt-8 text-center">
          <p className="text-slate-500 text-xs">Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">Login</Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default Signup;
