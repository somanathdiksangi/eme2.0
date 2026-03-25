import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Edit, Check, AlertCircle } from 'lucide-react';

const CropDetail = () => {
  const { id } = useParams();
  const [isEditing, setIsEditing] = useState(false);
  const [cropDetails, setCropDetails] = useState({
    name: 'Corn',
    type: 'Grain',
    plantingDate: '2023-04-15',
    expectedHarvest: '2023-09-20',
    healthStatus: 'Healthy'
  });

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCropDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value
    }));
  };

  const handleSave = () => {
    // Save changes to backend or state management
    setIsEditing(false);
  };

  return (
      <div className="max-w-2xl mx-auto p-6 bg-gray-800 text-white rounded-lg shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold">{cropDetails.name} Details</h1>
          <button onClick={handleEditToggle} className="flex items-center text-blue-500 hover:text-blue-400">
            <Edit className="mr-1" /> {isEditing ? 'Cancel' : 'Edit'}
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">Type:</span>
            {isEditing ? (
              <input
                type="text"
                name="type"
                value={cropDetails.type}
                onChange={handleChange}
                className="bg-gray-700 text-white p-2 rounded"
              />
            ) : (
              <span>{cropDetails.type}</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Planting Date:</span>
            {isEditing ? (
              <input
                type="date"
                name="plantingDate"
                value={cropDetails.plantingDate}
                onChange={handleChange}
                className="bg-gray-700 text-white p-2 rounded"
              />
            ) : (
              <span>{cropDetails.plantingDate}</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Expected Harvest:</span>
            {isEditing ? (
              <input
                type="date"
                name="expectedHarvest"
                value={cropDetails.expectedHarvest}
                onChange={handleChange}
                className="bg-gray-700 text-white p-2 rounded"
              />
            ) : (
              <span>{cropDetails.expectedHarvest}</span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Health Status:</span>
            {isEditing ? (
              <input
                type="text"
                name="healthStatus"
                value={cropDetails.healthStatus}
                onChange={handleChange}
                className="bg-gray-700 text-white p-2 rounded"
              />
            ) : (
              <span>{cropDetails.healthStatus}</span>
            )}
          </div>
        </div>
        {isEditing && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center bg-green-600 hover:bg-green-500 text-white font-semibold px-4 py-2 rounded"
            >
              <Check className="mr-1" /> Save
            </button>
          </div>
        )}
        <div className="mt-6 p-4 bg-gray-700 rounded text-sm flex items-center">
          <AlertCircle className="mr-2 text-yellow-400" />
          Ensure all details are accurate to maintain optimal crop management.
        </div>
      </div>
  );
};

export default CropDetail;