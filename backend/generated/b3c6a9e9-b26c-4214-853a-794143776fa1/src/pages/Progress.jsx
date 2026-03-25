import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import Layout from '../components/Layout';

const Progress = () => {
  const [progress, setProgress] = useState({
    workouts: 0,
    weight: 0,
    calories: 0,
  });

  const navigate = useNavigate();

  useEffect(() => {
    const storedProgress = localStorage.getItem('progress');
    if (storedProgress) {
      setProgress(JSON.parse(storedProgress));
    }
  }, []);

  const handleWorkoutIncrement = () => {
    setProgress((prevProgress) => ({
      ...prevProgress,
      workouts: prevProgress.workouts + 1,
    }));
  };

  const handleWeightIncrement = () => {
    setProgress((prevProgress) => ({
      ...prevProgress,
      weight: prevProgress.weight + 1,
    }));
  };

  const handleCaloriesIncrement = () => {
    setProgress((prevProgress) => ({
      ...prevProgress,
      calories: prevProgress.calories + 1,
    }));
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  useEffect(() => {
    localStorage.setItem('progress', JSON.stringify(progress));
  }, [progress]);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-4 pt-6 md:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-200">Track Progress</h1>
          <button
            className="bg-gray-800 hover:bg-gray-700 transition duration-200 rounded-md p-2"
            onClick={handleBackToHome}
          >
            <Home size={24} className="text-gray-200" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gray-800 rounded-md p-4 shadow-md">
            <h2 className="text-lg font-bold text-gray-200 mb-2">Workouts</h2>
            <p className="text-3xl font-bold text-gray-200">{progress.workouts}</p>
            <button
              className="bg-gray-700 hover:bg-gray-600 transition duration-200 rounded-md p-2 mt-4"
              onClick={handleWorkoutIncrement}
            >
              +1
            </button>
          </div>
          <div className="bg-gray-800 rounded-md p-4 shadow-md">
            <h2 className="text-lg font-bold text-gray-200 mb-2">Weight</h2>
            <p className="text-3xl font-bold text-gray-200">{progress.weight} kg</p>
            <button
              className="bg-gray-700 hover:bg-gray-600 transition duration-200 rounded-md p-2 mt-4"
              onClick={handleWeightIncrement}
            >
              +1 kg
            </button>
          </div>
          <div className="bg-gray-800 rounded-md p-4 shadow-md">
            <h2 className="text-lg font-bold text-gray-200 mb-2">Calories</h2>
            <p className="text-3xl font-bold text-gray-200">{progress.calories} kcal</p>
            <button
              className="bg-gray-700 hover:bg-gray-600 transition duration-200 rounded-md p-2 mt-4"
              onClick={handleCaloriesIncrement}
            >
              +1 kcal
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Progress;