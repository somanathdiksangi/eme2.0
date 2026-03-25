import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Dumbbell, Activity, Calendar, CreditCard, Map } from 'lucide-react';

const Layout = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-800 text-white flex flex-col">
        <div className="p-6 text-lg font-bold">GymMaster</div>
        <nav className="flex-1">
          <ul>
            <li>
              <NavLink to="/" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <Home className="mr-3 w-4 h-4" /> Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/equipment" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <Dumbbell className="mr-3 w-4 h-4" /> Equipment
              </NavLink>
            </li>
            <li>
              <NavLink to="/exercises" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <Activity className="mr-3 w-4 h-4" /> Exercises
              </NavLink>
            </li>
            <li>
              <NavLink to="/bookings" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <Calendar className="mr-3 w-4 h-4" /> Bookings
              </NavLink>
            </li>
            <li>
              <NavLink to="/membership" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <CreditCard className="mr-3 w-4 h-4" /> Membership
              </NavLink>
            </li>
            <li>
              <NavLink to="/map" className={({isActive}) => `flex items-center px-6 py-2 hover:bg-gray-700 ${isActive ? 'bg-gray-700' : ''}`}>
                <Map className="mr-3 w-4 h-4" /> Gym Map
              </NavLink>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-8 bg-gray-50">
        {children}
      </main>
    </div>
  );
};

export default Layout;
