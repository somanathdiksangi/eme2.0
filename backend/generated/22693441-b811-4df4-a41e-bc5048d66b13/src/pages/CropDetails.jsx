import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Info, AlertTriangle } from 'lucide-react';
import CropHealthSummary from '../components/CropHealthSummary';
import Layout from '../components/Layout';

const CropDetails = () => {
  const { cropId } = useParams();
  const [cropData, setCropData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated API call to fetch crop data by ID
    const fetchCropData = async () => {
      try {
        // Replace with actual API call
        const response = await fetch(`/api/crops/${cropId}`);
        const data = await response.json();
        setCropData(data);
      } catch (error) {
        console.error('Failed to fetch crop data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCropData();
  }, [cropId]);

  if (loading) {
    return <div className="text-gray-200">Loading crop details...</div>;
  }

  if (!cropData) {
    return <div className="text-red-500">Failed to load crop data.</div>;
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-900 text-gray-200">
        <h1 className="text-3xl font-bold mb-4">{cropData.name} Details</h1>
        
        <CropHealthSummary data={cropData.healthMetrics} />

        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-2 flex items-center">
            <Info className="mr-2" /> Historical Health Data
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cropData.historicalData}>
              <Line type="monotone" dataKey="healthIndex" stroke="#22d3ee" />
              <CartesianGrid stroke="#555" />
              <XAxis dataKey="date" stroke="#ccc" />
              <YAxis stroke="#ccc" />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {cropData.alerts.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-2 flex items-center text-red-500">
              <AlertTriangle className="mr-2" /> Alerts
            </h2>
            <ul className="list-disc pl-5">
              {cropData.alerts.map((alert, index) => (
                <li key={index} className="mb-1">
                  {alert.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CropDetails;