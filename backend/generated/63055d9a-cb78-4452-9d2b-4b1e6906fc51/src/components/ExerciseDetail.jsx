import React from 'react';
import { useParams } from 'react-router-dom';
import { exercises } from '../data/mock';
import { Play, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const ExerciseDetail = () => {
  const { id } = useParams();
  const exercise = exercises.find((ex) => ex.id === parseInt(id));

  if (!exercise) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Award className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800">Exercise Not Found</h1>
          <p className="mt-2 text-gray-600">
            Sorry, we couldn't find the exercise you're looking for.
          </p>
          <Link
            to="/exercises"
            className="inline-block mt-6 px-6 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
          >
            Back to Exercises
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="bg-white shadow-lg rounded-xl overflow-hidden">
        <div className="relative">
          <img
            src={exercise.image}
            alt={exercise.name}
            className="w-full h-64 object-cover"
          />
          <a
            href={exercise.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-0 right-0 mt-4 mr-4 bg-white p-2 rounded-full shadow-lg hover:scale-105 transition-transform"
          >
            <Play className="w-6 h-6 text-red-600" />
          </a>
        </div>
        <div className="p-8">
          <h2 className="text-4xl font-bold text-gray-900">{exercise.name}</h2>
          <p className="mt-4 text-xl text-gray-700">{exercise.description}</p>
          <div className="mt-8">
            <h3 className="text-2xl font-semibold text-gray-800">Instructions</h3>
            <ul className="mt-4 list-disc list-inside text-gray-600">
              {exercise.instructions.map((step, index) => (
                <li key={index} className="mt-2">
                  {step}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <h3 className="text-2xl font-semibold text-gray-800">
              Muscle Group: <span className="text-red-600">{exercise.muscle_group}</span>
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExerciseDetail;