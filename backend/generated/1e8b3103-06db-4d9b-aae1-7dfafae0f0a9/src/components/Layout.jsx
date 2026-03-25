import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from '../pages/Home';
import Dashboard from '../pages/Dashboard';
import Trainers from '../pages/Trainers';
import Header from './Header';
import Footer from './Footer';
import Container from './Container';

function Layout() {
  return (
    <BrowserRouter>
      <Header />
      <Container className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trainers" element={<Trainers />} />
        </Routes>
      </Container>
      <Footer />
    </BrowserRouter>
  );
}

export default Layout;