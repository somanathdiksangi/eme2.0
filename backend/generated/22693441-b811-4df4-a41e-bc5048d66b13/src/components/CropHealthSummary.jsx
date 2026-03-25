import React from 'react';
import { Thermometer, Droplet, Bug } from 'lucide-react';

const CropHealthSummary = ({ soilMoisture, temperature, pestActivity }) => {
  return (
    <div className="bg-gray-800 text-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold mb-4">Crop Health Summary</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="flex items-center p-4 bg-gray-700 rounded-lg">
          <Thermometer className="w-8 h-8 text-red-500" />
          <div className="ml-4">
            <p className="text-lg font-medium">Temperature</p>
            <p className="text-xl">{temperature}°C</p>
          </div>
        </div>
        
        <div className="flex items-center p-4 bg-gray-700 rounded-lg">
          <Droplet className="w-8 h-8 text-blue-500" />
          <div className="ml-4">
            <p className="text-lg font-medium">Soil Moisture</p>
            <p className="text-xl">{soilMoisture}%</p>
          </div>
        </div>
        
        <div className="flex items-center p-4 bg-gray-700 rounded-lg">
          <Bug className="w-8 h-8 text-green-500" />
          <div className="ml-4">
            <p className="text-lg font-medium">Pest Activity</p>
            <p className="text-xl">{pestActivity}</p>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default CropHealthSummary;