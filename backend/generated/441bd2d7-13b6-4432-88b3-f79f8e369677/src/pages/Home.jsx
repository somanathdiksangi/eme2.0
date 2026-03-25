import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react-native';
import Layout from '../components/Layout.jsx';

const Home = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-5xl font-bold text-white mb-4">Welcome to Somu Gym</h1>
        <p className="text-lg text-gray-300 mb-8">Your fitness journey starts here</p>
        <div className="flex flex-row justify-center space-x-4">
          <Link to="/classes" className="bg-orange-500 hover:bg-orange-700 py-2 px-4 rounded-md text-white">
            Book a Class
          </Link>
          <Link to="/workouts" className="bg-orange-500 hover:bg-orange-700 py-2 px-4 rounded-md text-white">
            Track Your Workouts
          </Link>
          <Link to="/trainers" className="bg-orange-500 hover:bg-orange-700 py-2 px-4 rounded-md text-white">
            Find a Trainer
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default Home;