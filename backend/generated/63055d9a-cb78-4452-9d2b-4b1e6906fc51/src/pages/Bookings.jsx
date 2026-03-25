import { useState } from 'react';
import { Calendar, Clock, User } from 'lucide-react';
import BookingForm from '../components/BookingForm';
import SessionCalendar from '../components/SessionCalendar';
import { bookings } from '../data/mock';

const Bookings = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);  // Reset time when date changes
  };

  const handleTimeChange = (time) => {
    setSelectedTime(time);
  };

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <h1 className="text-4xl font-bold text-white mb-10">Premium Booking</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <h2 className="text-2xl text-white flex items-center mb-6">
            <Calendar className="w-6 h-6 mr-2" /> Select a Date
          </h2>
          <SessionCalendar
            bookings={bookings}
            selectedDate={selectedDate}
            onDateChange={handleDateChange}
          />
        </div>
        <div>
          <h2 className="text-2xl text-white flex items-center mb-6">
            <Clock className="w-6 h-6 mr-2" /> Select a Time
          </h2>
          {selectedDate && (
            <BookingForm
              bookings={bookings}
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              onTimeChange={handleTimeChange}
            />
          )}
          {!selectedDate && (
            <p className="text-gray-400">Please select a date first.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        {selectedDate && selectedTime && (
          <div className="bg-gray-900 p-6 rounded-xl shadow-lg">
            <h3 className="text-xl text-white mb-4">Booking Summary</h3>
            <p className="text-gray-300">
              <span className="font-semibold">Date:</span> {selectedDate.toDateString()}
            </p>
            <p className="text-gray-300">
              <span className="font-semibold">Time:</span> {selectedTime}
            </p>
            <button className="mt-6 bg-[#D4AC0D] text-white py-2 px-4 rounded-lg hover:scale-105 transition-transform duration-200 focus:ring-2 focus:ring-[#A93226] focus:outline-none">
              Confirm Booking
            </button>
          </div>
        )}
        {!selectedTime && selectedDate && (
          <p className="text-gray-400 mt-10">Please select a time to proceed.</p>
        )}
      </div>
    </div>
  );
};

export default Bookings;