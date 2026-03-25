import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Layout from '../components/Layout';
import TrainerCard from '../components/TrainerCard';
import WorkoutPlanCard from '../components/WorkoutPlanCard';

const Home = () => {
  return (
    <Layout>
      <div className="bg-dark-blue h-screen flex flex-col justify-center items-center">
        <h1 className="text-5xl font-bold text-white mb-4">Welcome to Gym Hub</h1>
        <p className="text-lg text-gray-300 mb-8">
          Connect with certified personal trainers, access equipment tutorials, and get personalized workout plans
        </p>
        <Link to="/trainers" className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded">
          Explore Trainers <ArrowRight size={20} />
        </Link>
      </div>
      <div className="bg-gray-100 py-20">
        <div className="container mx-auto p-4 pt-6 md:p-6 lg:p-12 xl:p-24">
          <h2 className="text-3xl font-bold text-dark-blue mb-4">Featured Trainers</h2>
          <div className="flex flex-wrap justify-center -mx-4">
            <TrainerCard
              name="John Doe"
              specialty="Weightlifting"
              rating={4.5}
              reviews={100}
            />
            <TrainerCard
              name="Jane Smith"
              specialty="Yoga"
              rating={4.8}
              reviews={50}
            />
            <TrainerCard
              name="Bob Johnson"
              specialty="Cardio"
              rating={4.2}
              reviews={200}
            />
          </div>
        </div>
      </div>
      <div className="bg-gray-100 py-20">
        <div className="container mx-auto p-4 pt-6 md:p-6 lg:p-12 xl:p-24">
          <h2 className="text-3xl font-bold text-dark-blue mb-4">Popular Workout Plans</h2>
          <div className="flex flex-wrap justify-center -mx-4">
            <WorkoutPlanCard
              name="Beginner's Guide to Weightlifting"
              description="A 4-week workout plan for beginners"
              price={19.99}
            />
            <WorkoutPlanCard
              name="Yoga for Flexibility"
              description="A 6-week workout plan for improving flexibility"
              price={29.99}
            />
            <WorkoutPlanCard
              name="Cardio Blast"
              description="A 3-week workout plan for burning fat"
              price={9.99}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;