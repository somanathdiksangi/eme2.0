import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import useSWR from 'swr';
import axios from 'axios';
import { fetcher } from '../utils/fetcher';
import Layout from '../components/Layout';
import Header from '../components/Header';

const MarketPrices = () => {
  const { data: marketData, error } = useSWR('/api/market-prices', fetcher);

  if (error) return <div className="text-red-500">Failed to load market prices</div>;
  if (!marketData) return <div>Loading...</div>;

  const formatDataForChart = (data) => {
    const labels = data.map(item => item.date);
    const prices = data.map(item => item.price);
    return {
      labels,
      datasets: [
        {
          label: 'Market Price',
          data: prices,
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.5)',
          fill: true,
          tension: 0.3,
        }
      ]
    };
  };

  return (
    <Layout>
      <Header title="Market Prices" />
      <div className="p-6 bg-gray-900 text-white">
        <h1 className="text-3xl font-semibold mb-6">Current Market Trends</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {marketData.map((crop, index) => (
            <div key={index} className="bg-gray-800 p-4 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold mb-2">{crop.name}</h2>
              <p className="text-lg mb-4">Current Price: ${crop.price.toFixed(2)}</p>
              <div className="flex items-center text-sm text-gray-400">
                {crop.trend === 'up' ? (
                  <ArrowUpRight className="text-green-500 mr-2" />
                ) : (
                  <ArrowDownRight className="text-red-500 mr-2" />
                )}
                {crop.trendPercentage.toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <h2 className="text-2xl font-semibold mb-4">Price History</h2>
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <Line data={formatDataForChart(marketData)} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MarketPrices;