import React from 'react';
import EquipmentCatalog from '../components/EquipmentCatalog';
import { equipment as equipmentData } from '../data/mock';

const Equipment = () => {
  return (
    <div className="px-8 py-16 max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-white mb-8">Explore Gym Equipment</h1>
      <EquipmentCatalog equipment={equipmentData} />
    </div>
  );
};

export default Equipment;