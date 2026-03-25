import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CalendarEvent } from 'lucide-react';
import Layout from '../components/Layout';
import axios from 'axios';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes');
      setClasses(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const bookClass = async (classId) => {
    try {
      const response = await axios.post(`/api/classes/${classId}/book`);
      setBookingSuccess(`Class ${classId} booked successfully`);
      setBookingError(null);
    } catch (error) {
      setBookingError(error.response.data.message);
      setBookingSuccess(null);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleBookClass = (classId) => {
    bookClass(classId);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-200 mb-4">
          Class Booking
        </h1>
        <div className="flex flex-wrap -mx-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className="w-full md:w-1/2 xl:w-1/3 p-4"
            >
              <div className="bg-gray-800 rounded-lg shadow-md p-4">
                <h2 className="text-lg font-bold text-gray-200 mb-2">
                  {cls.name}
                </h2>
                <p className="text-gray-500 mb-4">{cls.description}</p>
                <button
                  onClick={() => handleBookClass(cls.id)}
                  className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                >
                  Book Class
                </button>
              </div>
            </div>
          ))}
        </div>
        {bookingError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {bookingError}
          </div>
        )}
        {bookingSuccess && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {bookingSuccess}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Classes;