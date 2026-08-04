import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';

function Sidebar() {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Transactions', path: '/transactions' },
    { label: 'Budget', path: '/budget' },
    { label: 'Insights', path: '/insights' },
    { label: 'Reports', path: '/reports' },
    { label: 'Profile', path: '/profile' },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 h-screen flex flex-col shadow-2xl border-r border-slate-800">
      <div className="p-8 border-b border-slate-800/50">
        <h1 className="text-2xl font-bold tracking-tight text-white italic">
          Fin<span className="text-indigo-400">Track</span>
        </h1>
        <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-500 mt-1">
          AI-Powered Finance
        </p>
      </div>
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${
              isActive(item.path)
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(79,70,229,0.1)]'
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className={`text-sm font-medium ${isActive(item.path) ? 'text-white' : 'group-hover:translate-x-1 transition-transform duration-300'}`}>
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-800/50 mb-4">
        <button onClick={handleLogout} className="w-full flex items-center px-4 py-3 text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-400/5 rounded-xl transition-colors duration-300">
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
