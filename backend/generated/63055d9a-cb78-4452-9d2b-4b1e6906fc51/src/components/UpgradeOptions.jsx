import { useState } from 'react';
import { Check, CreditCard, Award } from 'lucide-react';

const upgradeOptions = [
  {
    id: 1,
    name: 'Basic Plan',
    price: 'Free',
    features: ['Access to equipment catalog', 'View exercise tutorials'],
  },
  {
    id: 2,
    name: 'Premium Plan',
    price: '$15/month',
    features: [
      'Unlimited equipment catalog access',
      'Detailed exercise tutorials',
      'Premium booking sessions',
      'Access to personal trainers',
    ],
  },
  {
    id: 3,
    name: 'Pro Plan',
    price: '$25/month',
    features: [
      'All benefits of Premium Plan',
      'One-on-one coaching sessions',
      'Custom workout plans',
      'Priority support',
    ],
  },
];

const UpgradeOptions = () => {
  const [selectedPlan, setSelectedPlan] = useState(null);

  const handleSelectPlan = (planId) => {
    setSelectedPlan(planId);
  };

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <h2 className="text-4xl font-bold text-center text-white mb-8">
        Upgrade Your Membership
      </h2>
      <div className="grid gap-8 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
        {upgradeOptions.map((option) => (
          <div
            key={option.id}
            className={`p-8 rounded-2xl shadow-lg transition-transform duration-300 ${
              selectedPlan === option.id
                ? 'bg-[#2E4053] text-white scale-105'
                : 'bg-white text-gray-800 hover:shadow-xl hover:-translate-y-1'
            }`}
            onClick={() => handleSelectPlan(option.id)}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold">{option.name}</h3>
              <CreditCard className="w-6 h-6" />
            </div>
            <p className="text-xl font-bold mb-4">{option.price}</p>
            <ul className="space-y-2 mb-6">
              {option.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <Check className="w-4 h-4 mr-2 text-[#A93226]" />
                  {feature}
                </li>
              ))}
            </ul>
            {selectedPlan === option.id ? (
              <button className="w-full py-2 text-sm font-bold text-white bg-[#A93226] rounded-lg transition-transform duration-200 hover:scale-105">
                Current Plan
              </button>
            ) : (
              <button className="w-full py-2 text-sm font-bold text-[#A93226] bg-transparent border border-[#A93226] rounded-lg transition-transform duration-200 hover:bg-[#A93226] hover:text-white hover:scale-105">
                Select Plan
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpgradeOptions;