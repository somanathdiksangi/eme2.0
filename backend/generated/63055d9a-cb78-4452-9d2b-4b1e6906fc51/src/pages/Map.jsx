import React from 'react';
import GymMap from '../components/GymMap';
import EquipmentLocator from '../components/EquipmentLocator';
import { equipment as equipmentData } from '../data/mock';

const Map = () => {
  return (
    <div className="max-w-7xl mx-auto py-16 px-8">
      <h1 className="text-4xl font-bold text-white mb-8">Interactive Gym Map</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 bg-gray-900 p-8 rounded-2xl shadow-xl">
          <GymMap data={equipmentData} />
        </div>
        <div className="flex-1 bg-gray-900 p-8 rounded-2xl shadow-xl">
          <EquipmentLocator data={equipmentData} />
        </div>
      </div>
    </div>
  );
};

export default Map;