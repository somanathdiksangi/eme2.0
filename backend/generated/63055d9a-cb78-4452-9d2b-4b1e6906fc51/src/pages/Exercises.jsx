import React, { useState } from 'react';
import ExerciseList from '../components/ExerciseList';
import ExerciseDetail from '../components/ExerciseDetail';
import { exercises } from '../data/mock';

const Exercises = () => {
  const [selectedExercise, setSelectedExercise] = useState(null);

  const handleSelectExercise = (exercise) => {
    setSelectedExercise(exercise);
  };

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <h1 className="text-4xl md:text-5xl font-bold text-center text-gray-100 mb-12">Exercise Tutorials</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="col-span-1 lg:col-span-2">
          <ExerciseList exercises={exercises} onSelect={handleSelectExercise} />
        </div>
        <div className="col-span-1">
          {selectedExercise ? (
            <ExerciseDetail exercise={selectedExercise} />
          ) : (
            <div className="bg-gray-800 p-8 rounded-xl shadow-xl text-center text-gray-300">
              <p>Select an exercise to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Exercises;