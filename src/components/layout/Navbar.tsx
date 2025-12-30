import { Link } from '@tanstack/react-router';

export function Navbar() {
  const linkBaseClass = "text-sm text-slate-400 transition-all hover:text-white px-3 py-2 rounded-md hover:bg-white/5";
  const linkActiveClass = "!text-white font-semibold bg-white/10 shadow-sm";

  return (
    // MUDANÇA: De bg-[#193036] para bg-[#0f172a] (Slate 900) + Borda
    <nav className="w-full h-[40px] flex items-center justify-between px-8 bg-[#0f172a] border-b border-slate-800 text-white shadow-sm">
      
      <Link 
        to="/" 
        className="text-lg font-bold tracking-tight flex items-center gap-2"
      >
        {/* Um pequeno detalhe visual no logo */}
        <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"></div>
        Linear Dashboard
      </Link>
      
      <div className="flex items-center gap-2">
        <Link 
          to="/" 
          className={linkBaseClass}
          activeProps={{ className: linkActiveClass }}
        >
          Dashboard
        </Link>
      </div>
    </nav>
  );
}