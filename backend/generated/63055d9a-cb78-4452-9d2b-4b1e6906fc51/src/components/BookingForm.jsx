import { useState } from 'react';
import { Calendar, Clock, User, Check, AlertCircle } from 'lucide-react';

const BookingForm = ({ trainers, onSubmit }) => {
  const [formData, setFormData] = useState({
    trainerId: '',
    sessionDate: '',
    sessionTime: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.trainerId || !formData.sessionDate || !formData.sessionTime) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    onSubmit(formData);
  };

  return (
    <div className="max-w-lg mx-auto p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-6 flex items-center">
        <User className="mr-2" /> Book a Premium Session
      </h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Select Trainer</label>
          <select
            name="trainerId"
            value={formData.trainerId}
            onChange={handleChange}
            className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AC0D]"
          >
            <option value="">Choose a trainer</option>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Session Date</label>
          <div className="relative">
            <input
              type="date"
              name="sessionDate"
              value={formData.sessionDate}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AC0D]"
            />
            <Calendar className="absolute top-3 right-3 text-gray-400" />
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 dark:text-gray-300 mb-2">Session Time</label>
          <div className="relative">
            <input
              type="time"
              name="sessionTime"
              value={formData.sessionTime}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4AC0D]"
            />
            <Clock className="absolute top-3 right-3 text-gray-400" />
          </div>
        </div>
        {error && (
          <div className="mb-4 text-red-600 flex items-center">
            <AlertCircle className="mr-2" />
            {error}
          </div>
        )}
        <button
          type="submit"
          className="w-full p-3 bg-[#D4AC0D] text-white rounded-lg hover:bg-[#b6940a] focus:outline-none focus:ring-2 focus:ring-[#b6940a]"
        >
          <Check className="inline-block mr-2" /> Submit
        </button>
      </form>
    </div>
  );
};

export default BookingForm;