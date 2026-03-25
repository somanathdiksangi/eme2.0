import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { equipment } from '../data/mock';

const EquipmentCatalog = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEquipment = equipment.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold text-white mb-8">Equipment Catalog</h1>
      <div className="flex items-center border-b border-gray-700 mb-8 pb-4">
        <Search className="text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Search equipment..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 bg-transparent border-none focus:outline-none text-white placeholder-gray-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredEquipment.map((item) => (
          <div
            key={item.id}
            className="bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <img
              src={item.images[0]}
              alt={item.name}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h2 className="text-2xl font-semibold text-white mb-2">
              {item.name}
            </h2>
            <p className="text-gray-400 mb-4">{item.description}</p>
            <button className="bg-primary text-white py-2 px-4 rounded-lg hover:bg-secondary transition-colors duration-200">
              View Details
            </button>
          </div>
        ))}
      </div>
      {filteredEquipment.length === 0 && (
        <div className="text-center text-gray-400 mt-16">
          <p>No equipment found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default EquipmentCatalog;