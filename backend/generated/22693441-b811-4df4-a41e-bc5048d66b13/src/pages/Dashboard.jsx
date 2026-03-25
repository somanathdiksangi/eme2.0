import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import CropHealthSummary from '../components/CropHealthSummary';
import MarketPrices from '../components/MarketPrices';
import Alerts from '../components/Alerts';
import { Bell, BarChart, Leaf } from 'lucide-react';

const Dashboard = () => {
  const [cropHealthData, setCropHealthData] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // Fetch data from server or mock data
    fetchCropHealthData();
    fetchMarketPrices();
    fetchAlerts();
  }, []);

  const fetchCropHealthData = async () => {
    // Replace with actual data fetching logic
    const data = await fetch('/api/crop-health').then(res => res.json());
    setCropHealthData(data);
  };

  const fetchMarketPrices = async () => {
    // Replace with actual data fetching logic
    const data = await fetch('/api/market-prices').then(res => res.json());
    setMarketPrices(data);
  };

  const fetchAlerts = async () => {
    // Replace with actual data fetching logic
    const data = await fetch('/api/alerts').then(res => res.json());
    setAlerts(data);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <main className="p-6 md:p-10 lg:p-16">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-4">Crop Health Overview</h2>
            <div className="bg-gray-800 p-6 rounded-lg shadow-md">
              <CropHealthSummary data={cropHealthData} />
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-4">Market Prices</h2>
            <div className="bg-gray-800 p-6 rounded-lg shadow-md">
              <MarketPrices data={marketPrices} />
            </div>
          </div>
        </div>
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-4">Alerts & Notifications</h2>
          <div className="bg-gray-800 p-6 rounded-lg shadow-md">
            <Alerts data={alerts} />
          </div>
        </div>
      </main>
      <footer className="p-6 text-center text-gray-500">
        <p>&copy; 2023 CropCare. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Dashboard;