import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Header from '../components/Header';
import CropHealthSummary from '../components/CropHealthSummary';
import MarketPrices from '../components/MarketPrices';
import Alerts from '../components/Alerts';
import { ChevronRight } from 'lucide-react';

const Home = () => {
  return (
    <Layout>
      <Header />
      <main className="bg-gray-900 text-white min-h-screen flex flex-col items-center">
        <section className="w-full max-w-4xl px-4 py-8">
          <h1 className="text-4xl font-bold mb-4">Welcome to CropCare</h1>
          <p className="text-lg mb-8">
            Empowering farmers with data-driven insights to maximize crop yield and profitability.
          </p>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/dashboard"
              className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Dashboard</h2>
                <ChevronRight className="w-6 h-6" />
              </div>
              <p className="mt-2 text-gray-400">
                Access your personalized dashboard for crop health monitoring and market prices.
              </p>
            </Link>
            <Link
              to="/market-prices"
              className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Market Prices</h2>
                <ChevronRight className="w-6 h-6" />
              </div>
              <p className="mt-2 text-gray-400">
                Stay updated with the latest market trends and prices for your crops.
              </p>
            </Link>
            <Link
              to="/crop-details"
              className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700 transition-colors shadow-lg"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Crop Details</h2>
                <ChevronRight className="w-6 h-6" />
              </div>
              <p className="mt-2 text-gray-400">
                Dive deeper into detailed analytics and insights for your crops.
              </p>
            </Link>
          </div>
        </section>
        <section className="w-full max-w-4xl px-4 py-8">
          <CropHealthSummary />
          <MarketPrices />
          <Alerts />
        </section>
      </main>
    </Layout>
  );
};

export default Home;