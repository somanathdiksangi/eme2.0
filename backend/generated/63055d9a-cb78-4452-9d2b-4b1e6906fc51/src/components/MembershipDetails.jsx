import { useState } from 'react';
import { users } from '../data/mock';
import { User, Award, CreditCard } from 'lucide-react';

const MembershipDetails = () => {
  const [user] = useState(users[0]);

  return (
    <div className="bg-gray-900 text-white p-8 rounded-xl shadow-lg max-w-md mx-auto">
      <h2 className="text-3xl font-semibold mb-6 flex items-center">
        <User className="mr-2" />
        Membership Details
      </h2>
      <div className="border-t border-gray-700 pt-4">
        <div className="flex items-center mb-4">
          <Award className="mr-2 text-yellow-500" />
          <div>
            <h3 className="text-xl font-medium">Name</h3>
            <p className="text-gray-400">{user.name}</p>
          </div>
        </div>
        <div className="flex items-center mb-4">
          <CreditCard className="mr-2 text-green-500" />
          <div>
            <h3 className="text-xl font-medium">Email</h3>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center mb-4">
          <Award className="mr-2 text-yellow-500" />
          <div>
            <h3 className="text-xl font-medium">Membership Status</h3>
            <p className="text-gray-400">{user.membership_status}</p>
          </div>
        </div>
        {user.premium && (
          <div className="flex items-center mb-4">
            <Award className="mr-2 text-yellow-500" />
            <div>
              <h3 className="text-xl font-medium">Premium Member</h3>
              <p className="text-gray-400">Access to all premium features</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MembershipDetails;