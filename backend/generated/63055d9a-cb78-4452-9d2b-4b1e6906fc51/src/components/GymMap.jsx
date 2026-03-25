import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { equipmentLocations } from '../data/mock';
import EquipmentLocator from './EquipmentLocator';

const GymMap = () => {
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const handleEquipmentClick = (equipment) => {
    setSelectedEquipment(equipment);
  };

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 text-gray-100">
        Interactive Gym Map
      </h1>
      <div className="relative bg-gray-800 rounded-xl shadow-xl overflow-hidden">
        <div className="relative h-96 w-full">
          <img
            src="/assets/gym-layout.png"
            alt="Gym Layout"
            className="w-full h-full object-cover"
          />
          {equipmentLocations.map((equipment) => (
            <div
              key={equipment.id}
              className="absolute"
              style={{
                top: equipment.position.top,
                left: equipment.position.left,
              }}
              onClick={() => handleEquipmentClick(equipment)}
            >
              <MapPin
                size={24}
                className="text-yellow-500 hover:text-yellow-400 cursor-pointer transition-colors duration-200"
              />
            </div>
          ))}
        </div>
      </div>
      {selectedEquipment && (
        <div className="mt-8">
          <EquipmentLocator equipment={selectedEquipment} />
        </div>
      )}
    </div>
  );
};

export default GymMap;