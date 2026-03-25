import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';

const PremiumMembership = () => {
  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4 md:p-6 lg:p-8 mt-12 mb-12">
        <h1 className="text-3xl md:text-5xl text-gray-200 font-bold mb-4">
          Premium Membership Plans
        </h1>
        <p className="text-lg md:text-2xl text-gray-400 mb-8">
          Unlock exclusive benefits and take your fitness journey to the next level
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-md">
            <h2 className="text-2xl md:text-3xl text-gray-200 font-bold mb-2">
              Basic
            </h2>
            <p className="text-lg md:text-2xl text-gray-400 mb-4">
              $9.99/month
            </p>
            <ul className="list-none mb-4">
              <li className="flex items-center mb-2">
                <ArrowRight size={20} className="text-green-400 mr-2" />
                <span className="text-lg md:text-2xl text-gray-400">
                  Access to exclusive workout content
                </span>
              </li>
              <li className="flex items-center mb-2">
                <ArrowRight size={20} className="text-green-400 mr-2" />
                <span className="text-lg md:text-2xl text-gray-400">
                  Priority booking for training sessions
                </span>
              </li>
            </ul>
            <Link
              to="/training-sessions"
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              Join Now
            </Link>
          </div>
          <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-md">
            <h2 className="text-2xl md:text-3xl text-gray-200 font-bold mb-2">
              Premium
            </h2>
            <p className="text-lg md:text-2xl text-gray-400 mb-4">
              $19.99/month
            </p>
            <ul className="list-none mb-4">
              <li className="flex items-center mb-2">
                <ArrowRight size={20} className="text-green-400 mr-2" />
                <span className="text-lg md:text-2xl text-gray-400">
                  Access to exclusive workout content
                </span>
              </li>
              <li className="flex items-center mb-2">
                <ArrowRight size={20} className="text-green-400 mr-2" />
                <span className="text-lg md:text-2xl text-gray-400">
                  Priority booking for training sessions
                </span>
              </li>
              <li className="flex items-center mb-2">
                <ArrowRight size={20} className="text-green-400 mr-2" />
                <span className="text-lg md:text-2xl text-gray-400">
                  Personalized training plans
                </span>
              </li>
            </ul>
            <Link
              to="/training-sessions"
              className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              Join Now
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PremiumMembership;