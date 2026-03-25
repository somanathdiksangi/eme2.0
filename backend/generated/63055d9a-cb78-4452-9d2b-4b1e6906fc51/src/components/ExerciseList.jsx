import React from 'react';
import { Play } from 'lucide-react';
import { exercises } from '../data/mock';

const ExerciseList = () => {
  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <h2 className="text-4xl font-bold text-center mb-12 text-white">Exercise Tutorials</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {exercises.map((exercise) => (
          <div
            key={exercise.id}
            className="bg-[#2E4053] p-6 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center justify-center h-48 bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={exercise.image}
                alt={exercise.name}
                className="object-cover h-full w-full"
              />
            </div>
            <h3 className="mt-6 text-2xl font-semibold text-white">{exercise.name}</h3>
            <p className="mt-2 text-gray-300">{exercise.muscle_group}</p>
            <div className="mt-4 flex justify-between items-center">
              <a
                href={exercise.video_url}
                className="text-[#D4AC0D] hover:text-[#A93226] transition-colors duration-200"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Play className="inline-block mr-2" />
                Watch Tutorial
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExerciseList;