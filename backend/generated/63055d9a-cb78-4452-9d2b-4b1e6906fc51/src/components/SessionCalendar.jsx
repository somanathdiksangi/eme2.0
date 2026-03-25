import React, { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { sessions } from '../data/mock';

const SessionCalendar = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableSessions, setAvailableSessions] = useState([]);

  const handleDateClick = (date) => {
    setSelectedDate(date);
    const sessionsForDate = sessions.filter(
      (session) => session.session_date === date
    );
    setAvailableSessions(sessionsForDate);
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Book Your Session
      </h2>
      <div className="grid grid-cols-7 gap-4 mb-6">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center font-medium text-gray-600">
            {day}
          </div>
        ))}
        {Array.from({ length: 30 }, (_, i) => {
          const day = i + 1;
          const date = `2023-10-${day.toString().padStart(2, '0')}`;
          return (
            <button
              key={date}
              className={`p-4 rounded-lg ${
                selectedDate === date
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              } hover:bg-blue-500 hover:text-white transition-all duration-200`}
              onClick={() => handleDateClick(date)}
            >
              {day}
            </button>
          );
        })}
      </div>
      <div>
        <h3 className="text-xl font-semibold mb-4 text-center text-gray-800">
          Available Sessions
        </h3>
        {availableSessions.length > 0 ? (
          <ul className="space-y-4">
            {availableSessions.map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between p-4 bg-gray-100 rounded-lg shadow-sm"
              >
                <div className="flex items-center space-x-3">
                  <Clock className="text-blue-600" />
                  <span className="text-gray-800">{session.time}</span>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-all duration-200">
                  Book
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center text-gray-500">
            No sessions available for this date.
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionCalendar;