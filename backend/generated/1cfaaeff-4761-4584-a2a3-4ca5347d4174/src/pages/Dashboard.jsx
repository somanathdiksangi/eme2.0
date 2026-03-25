import React from 'react';
import CropList from '../components/CropList';
import WeatherAlert from '../components/WeatherAlert';
import { BarChart3, Leaf, Sun, Cloud } from 'lucide-react';

const Dashboard = () => {
  return (
      <div className="p-6 text-white">
        <h1 className="text-3xl font-bold mb-4">Crop Management Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-800 p-4 rounded-lg shadow-md">
            <div className="flex items-center mb-2">
              <BarChart3 className="w-6 h-6 text-teal-400 mr-2" />
              <h2 className="text-xl font-semibold">Active Crops</h2>
            </div>
            <CropList />
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-md">
            <div className="flex items-center mb-2">
              <Sun className="w-6 h-6 text-yellow-400 mr-2" />
              <h2 className="text-xl font-semibold">Weather Alerts</h2>
            </div>
            <WeatherAlert />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-gray-800 p-4 rounded-lg shadow-md">
            <div className="flex items-center mb-2">
              <Leaf className="w-6 h-6 text-green-400 mr-2" />
              <h2 className="text-xl font-semibold">Upcoming Tasks</h2>
            </div>
            <ul className="space-y-2">
              <li className="flex items-center">
                <Cloud className="w-5 h-5 text-gray-400 mr-2" />
                <span>Water the cornfield</span>
              </li>
              <li className="flex items-center">
                <Cloud className="w-5 h-5 text-gray-400 mr-2" />
                <span>Fertilize the tomato crops</span>
              </li>
              <li className="flex items-center">
                <Cloud className="w-5 h-5 text-gray-400 mr-2" />
                <span>Harvest the rice paddies</span>
              </li>
            </ul>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-md">
            <div className="flex items-center mb-2">
              <Cloud className="w-6 h-6 text-blue-400 mr-2" />
              <h2 className="text-xl font-semibold">Crop Health Indicators</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center">
                <Sun className="w-5 h-5 text-yellow-400 mr-2" />
                <span>Tomatoes: Good</span>
              </div>
              <div className="flex items-center">
                <Sun className="w-5 h-5 text-yellow-400 mr-2" />
                <span>Rice: Moderate</span>
              </div>
              <div className="flex items-center">
                <Sun className="w-5 h-5 text-yellow-400 mr-2" />
                <span>Corn: Excellent</span>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default Dashboard;