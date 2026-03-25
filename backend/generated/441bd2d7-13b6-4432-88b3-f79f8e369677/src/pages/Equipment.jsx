import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';

function Equipment() {
  const [equipment, setEquipment] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [equipmentPerPage] = useState(12);

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        const response = await fetch('/api/equipment');
        const data = await response.json();
        setEquipment(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchEquipment();
  }, []);

  const lastEquipmentIndex = currentPage * equipmentPerPage;
  const firstEquipmentIndex = lastEquipmentIndex - equipmentPerPage;
  const currentEquipment = equipment.slice(firstEquipmentIndex, lastEquipmentIndex);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const nextPage = () => {
    if (currentPage < Math.ceil(equipment.length / equipmentPerPage)) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-100">Equipment</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-8">
          {currentEquipment.map((item) => (
            <div key={item.id} className="bg-gray-800 rounded-lg shadow-lg p-4">
              <h2 className="text-lg font-bold text-gray-100">{item.name}</h2>
              <p className="text-gray-500">{item.description}</p>
              <Link to={`/equipment/${item.id}`} className="text-blue-500 hover:text-blue-700">
                View Details
              </Link>
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-8">
          <button
            className="bg-gray-800 hover:bg-gray-700 text-gray-100 hover:text-gray-200 py-2 px-4 rounded-lg"
            onClick={prevPage}
          >
            <ChevronLeft size={20} />
            Previous
          </button>
          <ul className="flex justify-center">
            {Array.from({ length: Math.ceil(equipment.length / equipmentPerPage) }, (_, i) => (
              <li key={i + 1}>
                <button
                  className={`bg-gray-800 hover:bg-gray-700 text-gray-100 hover:text-gray-200 py-2 px-4 rounded-lg ${
                    currentPage === i + 1 ? 'bg-gray-700' : ''
                  }`}
                  onClick={() => paginate(i + 1)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ul>
          <button
            className="bg-gray-800 hover:bg-gray-700 text-gray-100 hover:text-gray-200 py-2 px-4 rounded-lg"
            onClick={nextPage}
          >
            Next
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Equipment;