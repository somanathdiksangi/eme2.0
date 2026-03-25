import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { TrendingUp, TrendingDown } from 'lucide-react';
import 'chart.js/auto';

const MarketPrices = () => {
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const response = await fetch('/api/market-prices');
        const data = await response.json();
        setMarketData(data);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
  }, []);

  const formatPriceChange = (change) => {
    return (
      <span className={`flex items-center ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
        {change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        {`${change.toFixed(2)}%`}
      </span>
    );
  };

  const chartData = {
    labels: marketData.map((item) => item.date),
    datasets: [
      {
        label: 'Market Prices',
        data: marketData.map((item) => item.price),
        borderColor: '#4F46E5',
        backgroundColor: 'rgba(79, 70, 229, 0.2)',
        fill: true,
      },
    ],
  };

  return (
    <div className="p-6 bg-gray-900 text-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Market Prices</h2>
      {loading ? (
        <p>Loading market prices...</p>
      ) : (
        <div>
          <div className="mb-6">
            <Line data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
          <table className="w-full table-auto bg-gray-800 rounded-lg">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Price</th>
                <th className="px-4 py-2 text-left">Change</th>
              </tr>
            </thead>
            <tbody>
              {marketData.map((item) => (
                <tr key={item.date} className="hover:bg-gray-700 transition-colors">
                  <td className="px-4 py-2">{item.date}</td>
                  <td className="px-4 py-2">${item.price.toFixed(2)}</td>
                  <td className="px-4 py-2">{formatPriceChange(item.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MarketPrices;