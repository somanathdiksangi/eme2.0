import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch } from 'lucide-react';
import Layout from '../components/Layout';
import TrainerCard from '../components/TrainerCard';

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTrainers, setFilteredTrainers] = useState([]);

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const response = await fetch('/api/trainers');
        const data = await response.json();
        setTrainers(data);
        setFilteredTrainers(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTrainers();
  }, []);

  const handleSearch = (event) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    const filtered = trainers.filter((trainer) => {
      return trainer.name.toLowerCase().includes(query) || trainer.specialty.toLowerCase().includes(query);
    });
    setFilteredTrainers(filtered);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-100 mb-4">Find Your Trainer</h1>
        <div className="flex justify-between mb-4">
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search trainers"
            className="w-1/2 py-2 pl-10 text-sm text-gray-200 bg-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <FiSearch size={20} className="absolute ml-2 mt-3 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredTrainers.map((trainer) => (
            <Link key={trainer.id} to={`/trainers/${trainer.id}`}>
              <TrainerCard trainer={trainer} />
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Trainers;