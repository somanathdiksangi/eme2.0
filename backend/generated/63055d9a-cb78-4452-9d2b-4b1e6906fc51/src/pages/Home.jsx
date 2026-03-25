import React from 'react';
import EquipmentCatalog from '../components/EquipmentCatalog';
import ExerciseList from '../components/ExerciseList';
import { equipment, exercises } from '../data/mock';

const Home = () => {
  return (
    <div className="space-y-12">
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16 px-6 rounded-2xl">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Welcome to GymMaster</h1>
          <p className="text-xl opacity-90">Explore top-notch gym equipment and exercises to boost your fitness journey.</p>
        </div>
      </header>
      <section>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Featured Equipment</h2>
        <EquipmentCatalog equipment={equipment.slice(0, 3)} />
      </section>
      <section>
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Featured Exercises</h2>
        <ExerciseList exercises={exercises.slice(0, 3)} />
      </section>
    </div>
  );
};

export default Home;
