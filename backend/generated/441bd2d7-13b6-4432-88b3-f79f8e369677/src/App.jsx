import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Classes } from './pages/Classes';
import { Equipment } from './pages/Equipment';
import { Workouts } from './pages/Workouts';
import { Trainers } from './pages/Trainers';
import { Layout } from './components/Layout';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/trainers" element={<Trainers />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;