import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
      <footer className="bg-gray-800 text-center py-4">
        <p className="text-sm text-gray-400">&copy; 2023 CropCare. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Layout;