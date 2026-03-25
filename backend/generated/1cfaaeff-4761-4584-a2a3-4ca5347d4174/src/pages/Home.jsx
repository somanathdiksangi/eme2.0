import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Sun, Droplets, BarChart3, Calendar, Thermometer } from 'lucide-react';

const Home = () => {
  return (
      <div className="text-white flex flex-col items-center justify-center py-8">
        <header className="text-center mb-10">
          <h1 className="text-5xl font-bold mb-4">Welcome to Crop Tracker</h1>
          <p className="text-lg text-gray-400">
            Optimize your yield and productivity with advanced crop management.
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Link to="/dashboard" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <Leaf className="w-12 h-12 mb-4 text-green-500 group-hover:text-green-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Crop Management Dashboard</h2>
            <p className="mt-2 text-gray-400">
              View and manage all active crops with ease.
            </p>
          </Link>
          <Link to="/weather-alerts" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <Sun className="w-12 h-12 mb-4 text-yellow-500 group-hover:text-yellow-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Weather-Based Alerts</h2>
            <p className="mt-2 text-gray-400">
              Stay updated with real-time weather alerts.
            </p>
          </Link>
          <Link to="/scheduler" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <Calendar className="w-12 h-12 mb-4 text-blue-500 group-hover:text-blue-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Planting & Harvesting Scheduler</h2>
            <p className="mt-2 text-gray-400">
              Plan and track your planting and harvesting schedules.
            </p>
          </Link>
          <Link to="/crop-health" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <Thermometer className="w-12 h-12 mb-4 text-red-500 group-hover:text-red-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Crop Health Monitoring</h2>
            <p className="mt-2 text-gray-400">
              Monitor and improve crop health with expert insights.
            </p>
          </Link>
          <Link to="/analytics" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <BarChart3 className="w-12 h-12 mb-4 text-purple-500 group-hover:text-purple-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Analytics & Reports</h2>
            <p className="mt-2 text-gray-400">
              Generate and review detailed reports on crop performance.
            </p>
          </Link>
          <Link to="/support" className="group block p-6 bg-gray-800 rounded-lg shadow-lg hover:bg-gray-700 transition duration-300">
            <Droplets className="w-12 h-12 mb-4 text-blue-500 group-hover:text-blue-400 transition duration-300" />
            <h2 className="text-2xl font-bold">Support & Resources</h2>
            <p className="mt-2 text-gray-400">
              Access support and learn more about crop management.
            </p>
          </Link>
        </div>
      </div>
  );
};

export default Home;