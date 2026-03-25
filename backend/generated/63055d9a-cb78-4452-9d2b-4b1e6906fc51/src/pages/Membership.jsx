import React from 'react';
import MembershipDetails from '../components/MembershipDetails';
import UpgradeOptions from '../components/UpgradeOptions';
import { users } from '../data/mock';

const Membership = () => {
  // Assuming the first user is the logged-in user for demonstration
  const user = users[0];

  return (
    <div className="max-w-7xl mx-auto py-16 px-6 lg:px-8">
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Membership Management</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <MembershipDetails user={user} />
        </div>
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <UpgradeOptions user={user} />
        </div>
      </div>
    </div>
  );
};

export default Membership;