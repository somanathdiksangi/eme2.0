import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CropDetails from './pages/CropDetails';
import MarketPrices from './pages/MarketPrices';
import Header from './components/Header';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <div className="bg-gray-900 text-white min-h-screen">
        <Header />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/crop-details" element={<CropDetails />} />
            <Route path="/market-prices" element={<MarketPrices />} />
          </Routes>
        </Layout>
      </div>
    </Router>
  );
}

export default App;