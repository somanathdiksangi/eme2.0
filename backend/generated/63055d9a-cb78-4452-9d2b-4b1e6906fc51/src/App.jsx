import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Equipment from './pages/Equipment';
import Exercises from './pages/Exercises';
import Bookings from './pages/Bookings';
import Membership from './pages/Membership';
import Map from './pages/Map';

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/map" element={<Map />} />
      </Routes>
    </Layout>
  );
};

export default App;