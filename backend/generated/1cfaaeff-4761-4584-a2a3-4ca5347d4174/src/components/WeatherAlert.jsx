import React from 'react';
import { AlertCircle, Sun, Cloud, Droplets, Thermometer } from 'lucide-react';

const WeatherAlert = ({ weatherData }) => {
  if (!weatherData) return null;

  const { temperature, condition, humidity, alert } = weatherData;

  return (
    <div className="bg-gray-800 text-white p-4 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center">
          <AlertCircle className="text-red-500 mr-2" />
          Weather Alert
        </h2>
        {alert && (
          <div className="bg-red-600 text-xs px-2 py-1 rounded-md">
            {alert}
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="flex items-center space-x-4">
          <Thermometer className="text-yellow-500" />
          <span className="text-lg">{temperature}°C</span>
        </div>
        <div className="flex items-center space-x-4 mt-2">
          <Sun className="text-yellow-400" />
          <span className="text-lg">{condition}</span>
        </div>
        <div className="flex items-center space-x-4 mt-2">
          <Droplets className="text-blue-400" />
          <span className="text-lg">{humidity}% Humidity</span>
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm">
          Stay updated with the latest weather information to protect your crops.
        </p>
      </div>
    </div>
  );
};

export default WeatherAlert;