import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Dumbbell, Users, Trophy, Star } from 'lucide-react';
import Layout from '../components/Layout';

const Home = () => {
  return (
    <Layout>
      <div className="min-h-[80vh] flex flex-col justify-center items-center p-6 text-center">
        <div className="mb-8">
          <Dumbbell className="w-16 h-16 text-amber-400 mx-auto mb-4" />
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4">FitHub</h1>
          <p className="text-lg text-zinc-400 max-w-md mx-auto">Unlock your full potential with premium fitness plans, expert trainers, and personalized workouts.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-12">
          <Link to="/premium-membership" className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 px-6 rounded-xl transition-colors">
            Explore Premium <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/workout-plans" className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-6 rounded-xl border border-zinc-700 transition-colors">
            View Workouts
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl w-full">
          {[
            { icon: Dumbbell, title: 'Workout Plans', desc: 'Personalized routines for every level' },
            { icon: Users, title: 'Expert Trainers', desc: 'Connect with certified professionals' },
            { icon: Trophy, title: 'Track Progress', desc: 'Monitor your fitness journey' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="p-5 bg-zinc-900 border border-zinc-800 rounded-xl text-center">
              <Icon className="w-8 h-8 text-amber-400 mx-auto mb-2" />
              <h3 className="font-bold text-sm text-white mb-1">{title}</h3>
              <p className="text-xs text-zinc-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Home;
