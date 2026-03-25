import React from 'react';
import { Link } from 'react-router-dom';
import { Home, BarChart2, Bell, Info } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-gray-900 text-white shadow-md">
      <div className="container mx-auto flex justify-between items-center py-4 px-6">
        <Link to="/" className="text-2xl font-bold text-teal-400 hover:text-teal-300 transition duration-200">
          CropCare
        </Link>
        <nav className="flex space-x-6">
          <Link
            to="/"
            className="flex items-center space-x-2 hover:text-teal-300 transition duration-200"
          >
            <Home size={20} />
            <span>Home</span>
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center space-x-2 hover:text-teal-300 transition duration-200"
          >
            <BarChart2 size={20} />
            <span>Dashboard</span>
          </Link>
          <Link
            to="/market-prices"
            className="flex items-center space-x-2 hover:text-teal-300 transition duration-200"
          >
            <BarChart2 size={20} />
            <span>Market Prices</span>
          </Link>
          <Link
            to="/alerts"
            className="flex items-center space-x-2 hover:text-teal-300 transition duration-200"
          >
            <Bell size={20} />
            <span>Alerts</span>
          </Link>
          <Link
            to="/about"
            className="flex items-center space-x-2 hover:text-teal-300 transition duration-200"
          >
            <Info size={20} />
            <span>About</span>
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;