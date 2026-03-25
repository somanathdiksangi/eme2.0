import React, { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { equipment } from '../data/mock';

const EquipmentLocator = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
  };

  const filteredEquipment = equipment.filter((item) =>
    item.name.toLowerCase().includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">Find Equipment</h1>
        <div className="flex items-center bg-gray-800 rounded-xl shadow-lg">
          <Search className="text-gray-400 ml-4" />
          <input
            type="text"
            className="bg-transparent text-white flex-grow py-4 px-6 focus:outline-none"
            placeholder="Search equipment..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredEquipment.map((item) => (
          <div
            key={item.id}
            className="bg-gray-900 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">{item.name}</h2>
              <MapPin className="text-secondary" />
            </div>
            <p className="text-gray-400">{item.description}</p>
            <div className="mt-4">
              <button className="bg-secondary text-black py-2 px-4 rounded-lg hover:bg-accent transition-colors duration-200">
                Locate on Map
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EquipmentLocator;