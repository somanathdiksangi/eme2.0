import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react-native';

const WorkoutPlanCard = ({ plan }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-4 md:p-6 lg:p-8">
      <div className="flex flex-col md:flex-row justify-between">
        <div className="flex-1 pr-4 mb-4 md:mb-0">
          <h2 className="text-lg font-bold text-white">{plan && plan.name}</h2>
          <p className="text-sm text-gray-400">{plan && plan.description}</p>
        </div>
        <div className="flex justify-end">
          <Link
            to={`/workout-plans/${plan && plan.id}`}
            className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
          >
            View Plan <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap justify-between mt-4">
        <div className="w-full md:w-1/2 xl:w-1/3 p-4 mb-4 md:mb-0">
          <h3 className="text-sm font-bold text-gray-400">Workouts per Week</h3>
          <p className="text-lg font-bold text-white">{plan && plan.workoutsPerWeek}</p>
        </div>
        <div className="w-full md:w-1/2 xl:w-1/3 p-4 mb-4 md:mb-0">
          <h3 className="text-sm font-bold text-gray-400">Duration</h3>
          <p className="text-lg font-bold text-white">{plan && plan.duration} weeks</p>
        </div>
        <div className="w-full md:w-1/2 xl:w-1/3 p-4 mb-4 md:mb-0">
          <h3 className="text-sm font-bold text-gray-400">Difficulty</h3>
          <p className="text-lg font-bold text-white">{plan && plan.difficulty}</p>
        </div>
      </div>
    </div>
  );
};

export default WorkoutPlanCard;