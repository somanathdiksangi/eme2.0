import React from 'react';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

const mockData = {
  cropPerformance: [
    { name: 'Wheat', yield: 20, health: 85 },
    { name: 'Corn', yield: 15, health: 90 },
    { name: 'Soybean', yield: 18, health: 80 },
  ],
  financialOverview: {
    totalRevenue: 50000,
    totalExpenses: 30000,
    netProfit: 20000,
  },
};

const Reports = () => {
  return (
      <div className="p-6 text-white">
        <h1 className="text-3xl font-bold mb-6">Reports & Analytics</h1>
        
        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <BarChart3 className="mr-2" /> Crop Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockData.cropPerformance.map((crop, index) => (
              <div key={index} className="bg-gray-800 p-4 rounded-lg shadow-lg">
                <h3 className="text-xl font-medium">{crop.name}</h3>
                <p className="mt-2">Yield: {crop.yield} tons</p>
                <p>Health: {crop.health}%</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <TrendingUp className="mr-2" /> Financial Overview
          </h2>
          <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-2">
              <span>Total Revenue:</span>
              <span>${mockData.financialOverview.totalRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span>Total Expenses:</span>
              <span>${mockData.financialOverview.totalExpenses.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Net Profit:</span>
              <span className={`${mockData.financialOverview.netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${mockData.financialOverview.netProfit.toLocaleString()}
              </span>
            </div>
          </div>
        </section>
      </div>
  );
};

export default Reports;