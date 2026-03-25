import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Calendar, ChevronLeft, ChevronRight, Plus } from 'lucide-react';

const TrainingSessions = () => {
  const [trainingSessions, setTrainingSessions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrainingSessions = async () => {
      try {
        setTrainingSessions([
          { id: 1, title: 'Morning HIIT', date: '2026-03-22', time: '07:00', trainer: 'Alex', spots: 5 },
          { id: 2, title: 'Yoga Flow', date: '2026-03-22', time: '09:00', trainer: 'Sarah', spots: 8 },
          { id: 3, title: 'Strength Training', date: '2026-03-23', time: '18:00', trainer: 'Mike', spots: 3 },
        ]);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTrainingSessions();
  }, []);

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  const handleBookSession = async (sessionId) => {
    try {
      alert('Session booked!');
      navigate('/progress');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white">Training Sessions</h1>
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center">
            <Calendar className="text-gray-400 w-6 h-6 mr-2" />
            <input
              type="date"
              value={selectedDate.toISOString().slice(0, 10)}
              onChange={(e) => handleDateChange(new Date(e.target.value))}
              className="text-gray-200 bg-gray-800 border border-gray-700 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
          <Link
            to="/premium-membership"
            className="bg-gray-800 hover:bg-gray-700 text-gray-200 py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <Plus className="text-gray-400 w-6 h-6 mr-2" />
            Book a Session
          </Link>
        </div>
        <div className="mt-8">
          <table className="w-full table-auto">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-4 py-2 text-gray-200">Date</th>
                <th className="px-4 py-2 text-gray-200">Time</th>
                <th className="px-4 py-2 text-gray-200">Trainer</th>
                <th className="px-4 py-2 text-gray-200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {trainingSessions
                .filter((session) => session.date === selectedDate.toISOString().slice(0, 10))
                .map((session) => (
                  <tr key={session.id} className="bg-gray-700 hover:bg-gray-600">
                    <td className="px-4 py-2 text-gray-200">{session.date}</td>
                    <td className="px-4 py-2 text-gray-200">{session.time}</td>
                    <td className="px-4 py-2 text-gray-200">{session.trainer}</td>
                    <td className="px-4 py-2 text-gray-200">
                      <button
                        onClick={() => handleBookSession(session.id)}
                        className="bg-gray-800 hover:bg-gray-700 text-gray-200 py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                      >
                        Book
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default TrainingSessions;