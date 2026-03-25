import React from 'react';
import { Edit, Trash2, Leaf, Sprout } from 'lucide-react';

const crops = [
  { id: 1, name: 'Wheat', stage: 'Flowering', health: 'Good' },
  { id: 2, name: 'Corn', stage: 'Germination', health: 'Excellent' },
  { id: 3, name: 'Rice', stage: 'Maturity', health: 'Average' },
];

const CropList = () => {
  return (
    <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Crop List</h2>
      <ul className="space-y-4">
        {crops.map(crop => (
          <li key={crop.id} className="flex justify-between items-center bg-gray-800 p-4 rounded-md hover:bg-gray-700 transition-colors">
            <div className="flex items-center space-x-4">
              <Leaf className="text-green-400" />
              <span className="font-semibold">{crop.name}</span>
              <span className="text-sm text-gray-400">Stage: {crop.stage}</span>
              <span className="text-sm text-gray-400">Health: {crop.health}</span>
            </div>
            <div className="flex items-center space-x-3">
              <button className="text-blue-400 hover:text-blue-600 transition-colors">
                <Edit />
              </button>
              <button className="text-red-400 hover:text-red-600 transition-colors">
                <Trash2 />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CropList;