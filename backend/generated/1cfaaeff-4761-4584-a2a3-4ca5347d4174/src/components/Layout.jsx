import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, User, Settings, BarChart3, Leaf } from 'lucide-react';

const Layout = ({ children }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white';

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <aside className="w-64 bg-gray-800 flex flex-col">
        <div className="flex items-center justify-center h-16 border-b border-gray-700">
          <h1 className="text-xl font-semibold text-green-400">Crop Tracker</h1>
        </div>
        <nav className="flex flex-col mt-4 space-y-2">
          <Link to="/" className={`flex items-center px-4 py-2 transition ${isActive('/')}`}>
            <Home className="w-5 h-5 mr-2" /> Dashboard
          </Link>
          <Link to="/dashboard" className={`flex items-center px-4 py-2 transition ${isActive('/dashboard')}`}>
            <Leaf className="w-5 h-5 mr-2" /> Crops
          </Link>
          <Link to="/reports" className={`flex items-center px-4 py-2 transition ${isActive('/reports')}`}>
            <BarChart3 className="w-5 h-5 mr-2" /> Reports
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;