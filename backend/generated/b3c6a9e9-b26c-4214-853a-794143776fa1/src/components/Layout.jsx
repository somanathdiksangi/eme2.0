import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Dumbbell, Users, Calendar, BarChart3, Crown } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/workout-plans', label: 'Workouts', icon: Dumbbell },
  { to: '/training-sessions', label: 'Sessions', icon: Calendar },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/premium-membership', label: 'Premium', icon: Crown },
];

const Layout = ({ children }) => {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-white">
      <nav className="flex items-center justify-between px-6 py-3 border-b border-zinc-800 bg-zinc-900">
        <Link to="/" className="text-lg font-bold text-amber-400 flex items-center gap-2">
          <Dumbbell className="w-5 h-5" />FitHub
        </Link>
        <div className="flex items-center gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${pathname === to ? 'bg-amber-500/10 text-amber-400' : 'text-zinc-400 hover:text-white'}`}>
              <Icon className="w-3.5 h-3.5" />{label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="flex-1">{children}</main>
      <footer className="text-center py-4 text-xs text-zinc-600 border-t border-zinc-800">FitHub &copy; 2026</footer>
    </div>
  );
};

export default Layout;
