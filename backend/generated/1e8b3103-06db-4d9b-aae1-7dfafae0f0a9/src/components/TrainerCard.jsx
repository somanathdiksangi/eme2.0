import React from 'react';
import { Link } from 'react-router-dom';
import { User } from 'lucide-react-native';

const TrainerCard = ({ trainer }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-md p-4 flex flex-col justify-center items-center w-full md:w-1/2 xl:w-1/3">
      <div className="flex justify-center items-center mb-4">
        <User size={40} color="#ccc" />
      </div>
      <h2 className="text-lg font-bold text-gray-200 mb-2">{trainer?.name}</h2>
      <p className="text-sm text-gray-400 mb-4">{trainer?.specialty}</p>
      <div className="flex justify-between items-center w-full mb-4">
        <span className="text-sm text-gray-400">Availability:</span>
        <span className="text-sm text-gray-200">{trainer?.availability}</span>
      </div>
      <div className="flex justify-between items-center w-full mb-4">
        <span className="text-sm text-gray-400">Rating:</span>
        <span className="text-sm text-gray-200">{trainer?.rating}/5</span>
      </div>
      <Link
        to={`/trainers/${trainer?.id}`}
        className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
      >
        View Profile
      </Link>
    </div>
  );
};

export default TrainerCard;