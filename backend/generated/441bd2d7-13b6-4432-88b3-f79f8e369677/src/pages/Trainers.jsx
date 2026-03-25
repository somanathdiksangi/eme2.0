import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlus } from 'lucide-react';
import Layout from '../components/Layout';
import axios from 'axios';

const Trainers = () => {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const response = await axios.get('http://localhost:8000/trainers');
        setTrainers(response.data);
        setLoading(false);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTrainers();
  }, []);

  const handleBookTrainer = (trainerId) => {
    navigate(`/trainers/${trainerId}/book`);
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-200">Personal Trainers</h1>
        <button
          className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
          onClick={() => navigate('/trainers/new')}
        >
          <FiPlus size={18} className="mr-2" />
          Add New Trainer
        </button>
      </div>
      {loading ? (
        <div className="text-gray-200">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trainers.map((trainer) => (
            <div
              key={trainer.id}
              className="bg-gray-800 p-4 rounded shadow-md hover:shadow-lg transition duration-200"
            >
              <h2 className="text-lg font-bold text-gray-200 mb-2">
                {trainer.name}
              </h2>
              <p className="text-gray-400">{trainer.description}</p>
              <button
                className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded mt-4"
                onClick={() => handleBookTrainer(trainer.id)}
              >
                Book Trainer
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default Trainers;