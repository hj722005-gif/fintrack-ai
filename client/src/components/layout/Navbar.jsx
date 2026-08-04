import { useSelector } from 'react-redux';

function Navbar() {
  const { user } = useSelector((state) => state.auth);

  return (
    <nav className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200/60 shadow-sm">
      <div className="px-8 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">
            Finance <span className="text-indigo-600">Dashboard</span>
          </h2>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest mt-0.5">
            Real-time Analytics
          </p>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{user.name}</p>
                <p className="text-xs font-medium text-slate-500">{user.email}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-200 border-2 border-white">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            </div>
          ) : (
            <div className="h-10 w-10 rounded-full bg-slate-100 animate-pulse" />
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
