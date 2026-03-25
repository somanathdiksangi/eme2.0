import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { TrainerCard } from '../components/TrainerCard';
import { WorkoutPlanCard } from '../components/WorkoutPlanCard';
import { BookIcon, CalendarIcon, GearIcon } from '@icons/lucide';
import axios from 'axios';

const Dashboard = () => {
  const [trainers, setTrainers] = useState([]);
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState({});

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const response = await axios.get('/api/trainers');
        setTrainers(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    const fetchWorkoutPlans = async () => {
      try {
        const response = await axios.get('/api/workout-plans');
        setWorkoutPlans(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    const fetchBookings = async () => {
      try {
        const response = await axios.get('/api/bookings');
        setBookings(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/user');
        setUser(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchTrainers();
    fetchWorkoutPlans();
    fetchBookings();
    fetchUser();
  }, []);

  const handleBooking = async (trainerId) => {
    try {
      const response = await axios.post('/api/bookings', { trainerId });
      setBookings([...bookings, response.data]);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white mb-4">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gray-800 rounded-lg p-4 shadow-md">
            <h2 className="text-xl font-bold text-white mb-2">Trainers</h2>
            {trainers.map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer} handleBooking={handleBooking} />
            ))}
          </div>
          <div className="bg-gray-800 rounded-lg p-4 shadow-md">
            <h2 className="text-xl font-bold text-white mb-2">Workout Plans</h2>
            {workoutPlans.map((workoutPlan) => (
              <WorkoutPlanCard key={workoutPlan.id} workoutPlan={workoutPlan} />
            ))}
          </div>
          <div className="bg-gray-800 rounded-lg p-4 shadow-md">
            <h2 className="text-xl font-bold text-white mb-2">Bookings</h2>
            <ul>
              {bookings.map((booking) => (
                <li key={booking.id} className="py-2 border-b border-gray-700">
                  <span className="text-white">{booking.trainerId}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;