import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import Layout from '../components/Layout';
import axios from 'axios';

const Workouts = () => {
  const [workouts, setWorkouts] = useState([]);
  const [exercise, setExercise] = useState('');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    axios.get('/api/workouts')
      .then(response => {
        setWorkouts(response.data);
      })
      .catch(error => {
        console.error(error);
      });
  }, []);

  const handleAddWorkout = (event) => {
    event.preventDefault();
    const newWorkout = {
      exercise,
      weight,
      reps,
      date,
    };
    axios.post('/api/workouts', newWorkout)
      .then(response => {
        setWorkouts([...workouts, response.data]);
        setExercise('');
        setWeight('');
        setReps('');
        setDate('');
      })
      .catch(error => {
        console.error(error);
      });
  };

  return (
    <Layout>
      <div className="container mx-auto p-4 pt-6 md:p-6 lg:p-12 xl:p-24">
        <h1 className="text-3xl font-bold text-gray-200 mb-4">Workout Tracking</h1>
        <form onSubmit={handleAddWorkout} className="flex flex-col mb-4">
          <label className="text-gray-200 mb-2">Exercise:</label>
          <input
            type="text"
            value={exercise}
            onChange={(event) => setExercise(event.target.value)}
            className="bg-gray-800 text-gray-200 p-2 rounded mb-2"
          />
          <label className="text-gray-200 mb-2">Weight:</label>
          <input
            type="number"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            className="bg-gray-800 text-gray-200 p-2 rounded mb-2"
          />
          <label className="text-gray-200 mb-2">Reps:</label>
          <input
            type="number"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            className="bg-gray-800 text-gray-200 p-2 rounded mb-2"
          />
          <label className="text-gray-200 mb-2">Date:</label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="bg-gray-800 text-gray-200 p-2 rounded mb-2"
          />
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-gray-200 font-bold py-2 px-4 rounded"
          >
            <PlusCircle size={20} className="mr-2" />
            Add Workout
          </button>
        </form>
        <h2 className="text-2xl font-bold text-gray-200 mb-4">Workout History</h2>
        <ul>
          {workouts.map((workout) => (
            <li key={workout.id} className="bg-gray-800 p-2 rounded mb-2">
              <p>
                {workout.exercise} - {workout.weight}kg x {workout.reps} reps
              </p>
              <p>Completed on: {workout.date}</p>
            </li>
          ))}
        </ul>
      </div>
    </Layout>
  );
};

export default Workouts;