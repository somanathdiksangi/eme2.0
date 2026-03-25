import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const workoutPlans = [
  {
    id: 1,
    name: 'Beginner',
    description: 'A 4-day split routine for beginners, focusing on compound exercises.',
    price: 19.99,
    duration: '1 month',
  },
  {
    id: 2,
    name: 'Intermediate',
    description: 'A 5-day split routine for intermediate lifters, with a focus on progressive overload.',
    price: 29.99,
    duration: '3 months',
  },
  {
    id: 3,
    name: 'Advanced',
    description: 'A 6-day split routine for advanced lifters, with a focus on periodization and deload weeks.',
    price: 39.99,
    duration: '6 months',
  },
];

const WorkoutPlans = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + workoutPlans.length) % workoutPlans.length);
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % workoutPlans.length);
  };

  return (
    <Layout>
      <div className="container mx-auto p-4 pt-6 md:p-6 lg:p-12 xl:p-24">
        <h1 className="text-3xl font-bold text-gray-100 mb-4">Exclusive Workout Plans</h1>
        <div className="flex flex-col items-center md:flex-row md:justify-between">
          <div className="w-full md:w-1/2 xl:w-1/3 mb-4 md:mb-0">
            <h2 className="text-2xl font-bold text-gray-100 mb-2">{workoutPlans[currentIndex].name}</h2>
            <p className="text-gray-500 mb-4">{workoutPlans[currentIndex].description}</p>
            <p className="text-gray-500 mb-4">
              Price: ${workoutPlans[currentIndex].price} / {workoutPlans[currentIndex].duration}
            </p>
            <Link
              to={`/premium-membership`}
              className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
            >
              Purchase Plan
            </Link>
          </div>
          <div className="w-full md:w-1/2 xl:w-2/3 mb-4 md:mb-0">
            <div className="relative w-full h-64 md:h-96 lg:h-128 xl:h-160 bg-gray-800 rounded-md overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-center bg-cover bg-no-repeat">
                <img
                  src={`https://via.placeholder.com/800x600?text=Workout+${currentIndex + 1}`}
                  alt={`Workout ${currentIndex + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute top-0 left-0 w-full h-full flex justify-between items-center p-4">
                <button
                  onClick={handlePrevious}
                  className="bg-gray-700 hover:bg-gray-600 text-white rounded-full p-2"
                >
                  <ArrowLeft size={24} />
                </button>
                <button
                  onClick={handleNext}
                  className="bg-gray-700 hover:bg-gray-600 text-white rounded-full p-2"
                >
                  <ArrowRight size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default WorkoutPlans;