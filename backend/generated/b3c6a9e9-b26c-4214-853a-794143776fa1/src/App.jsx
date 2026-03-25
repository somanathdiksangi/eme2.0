import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PremiumMembership from './pages/PremiumMembership';
import WorkoutPlans from './pages/WorkoutPlans';
import TrainingSessions from './pages/TrainingSessions';
import Progress from './pages/Progress';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/premium-membership" element={<PremiumMembership />} />
      <Route path="/workout-plans" element={<WorkoutPlans />} />
      <Route path="/training-sessions" element={<TrainingSessions />} />
      <Route path="/progress" element={<Progress />} />
    </Routes>
  );
}

export default App;