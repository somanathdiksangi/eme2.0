import React from 'react';
import { useParams } from 'react-router-dom';
import { equipment } from '../data/mock';
import { Image as LucideImage, Info, Target } from 'lucide-react';

const EquipmentDetail = () => {
  const { id } = useParams();
  const item = equipment.find(e => e.id === parseInt(id, 10));

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <Info className="w-16 h-16 text-red-500" />
        <p className="text-2xl text-gray-500 mt-4">Equipment not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col space-y-6">
          <img src={item.images[0]} alt={item.name} className="w-full h-64 object-cover rounded-xl shadow-lg" />
          <div className="flex items-center space-x-4">
            <LucideImage className="w-8 h-8 text-secondary" />
            <h2 className="text-4xl font-bold text-white">{item.name}</h2>
          </div>
          <p className="text-lg text-gray-400">{item.description}</p>
        </div>
        <div className="flex flex-col space-y-4">
          <h3 className="text-2xl font-semibold text-white">Usage Instructions</h3>
          <ul className="list-disc list-inside space-y-2">
            {item.usage_instructions.map((step, index) => (
              <li key={index} className="text-lg text-gray-300">{step}</li>
            ))}
          </ul>
          <div className="flex items-center space-x-4 mt-6">
            <Target className="w-8 h-8 text-accent" />
            <h4 className="text-xl font-semibold text-white">Targeted Muscles</h4>
          </div>
          <ul className="list-disc list-inside space-y-2">
            {item.targeted_muscles.map((muscle, index) => (
              <li key={index} className="text-lg text-gray-300">{muscle}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetail;