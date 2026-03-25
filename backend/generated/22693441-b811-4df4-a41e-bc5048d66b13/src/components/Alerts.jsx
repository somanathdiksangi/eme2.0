import React, { useState, useEffect } from 'react';
import { Bell, XCircle } from 'lucide-react';

const Alerts = ({ alerts }) => {
  const [visibleAlerts, setVisibleAlerts] = useState(alerts);

  useEffect(() => {
    setVisibleAlerts(alerts);
  }, [alerts]);

  const dismissAlert = (id) => {
    setVisibleAlerts(visibleAlerts.filter(alert => alert.id !== id));
  };

  return (
    <div className="p-4 bg-gray-900 text-white rounded-lg shadow-md space-y-4">
      <h2 className="text-lg font-semibold flex items-center">
        <Bell className="mr-2" /> Alerts & Notifications
      </h2>
      {visibleAlerts.length === 0 ? (
        <p className="text-gray-400">No alerts at the moment.</p>
      ) : (
        <ul className="space-y-2">
          {visibleAlerts.map(alert => (
            <li key={alert.id} className="flex justify-between items-center bg-gray-800 p-3 rounded-md hover:bg-gray-700 transition duration-200">
              <div>
                <p className="font-medium">{alert.title}</p>
                <p className="text-sm text-gray-400">{alert.message}</p>
              </div>
              <button onClick={() => dismissAlert(alert.id)}>
                <XCircle className="text-red-500 hover:text-red-400 transition duration-200" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Alerts;