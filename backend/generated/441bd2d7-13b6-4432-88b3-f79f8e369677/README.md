# Somu Gym App

## Overview
The Somu Gym App is a web-based platform designed for members of the Somu gym to book classes, view equipment, track their workouts, and connect with personal trainers. The app aims to provide a seamless and engaging experience for gym members, enhancing their overall fitness journey. With a user-friendly interface and robust features, the Somu Gym App is perfect for fitness enthusiasts looking to take their workouts to the next level. The app's interactive features and personalized support make it an ideal solution for those seeking a comprehensive fitness experience.

## Target Audience
- **Primary**: Fitness enthusiasts and regular gym-goers who want to manage their workouts, book classes, and track their progress. Our primary persona, "Alex", is a 30-year-old marketing professional who visits the gym 3-4 times a week and values convenience, variety, and personalized support in their fitness routine.
- **Secondary**: Personal trainers and gym staff who want to manage classes, connect with clients, and provide personalized advice. Our secondary persona, "Jamie", is a 28-year-old personal trainer who works at the Somu gym and values a user-friendly platform to manage their clients and classes.

## Core Features

### 1. Class Booking System
**What it does**: Allows members to view and book classes, with features like calendar views, class descriptions, and trainer profiles. The system will also send reminders and notifications to members about upcoming classes and cancellations.
**User benefit**: Enables members to easily find and book classes that fit their schedule and interests, ensuring they never miss a workout.

### 2. Workout Tracking
**What it does**: Enables members to log their exercises, set fitness goals, and track their progress over time, with features like workout history, progress charts, and personalized recommendations.
**User benefit**: Helps members stay motivated and focused on their fitness goals, with a clear view of their progress and achievements.

### 3. Equipment Viewing
**What it does**: Allows members to view available gym equipment, with features like equipment descriptions, photos, and maintenance schedules.
**User benefit**: Enables members to plan their workouts in advance, ensuring they can use the equipment they need when they need it.

### 4. Personal Trainer Connection
**What it does**: Enables members to connect with personal trainers, with features like trainer profiles, messaging, and scheduling.
**User benefit**: Provides members with access to personalized advice and guidance, helping them achieve their fitness goals more effectively.

## Project Structure
The project is structured into the following folders and files:
- `package.json`: Dependencies and scripts
- `vite.config.js`: Vite configuration
- `tailwind.config.js`: TailwindCSS setup
- `postcss.config.js`: PostCSS for Tailwind
- `index.html`: HTML entry point with Vite
- `src/main.jsx`: React entry point
- `src/App.jsx`: Root component with router
- `src/index.css`: Global styles + Tailwind imports
- `src/pages/Home.jsx`: Landing/home page
- `src/pages/Classes.jsx`: Class booking page
- `src/pages/Equipment.jsx`: Equipment viewing page
- `src/pages/Workouts.jsx`: Workout tracking page
- `src/pages/Trainers.jsx`: Personal trainer connection page
- `src/components/Layout.jsx`: Shared layout wrapper
- `backend/server.py`: FastAPI backend with routes
- `backend/requirements.txt`: Python dependencies
- `README.md`: Project documentation

## Getting Started
To get started with the project, follow these steps:
1. Install the dependencies by running `npm install` in the project root.
2. Start the development server by running `npm run dev` in the project root.
3. Open the app in your web browser by navigating to `http://localhost:3000`.

## Contributing
Contributions are welcome! To contribute to the project, follow these steps:
1. Fork the repository to your own GitHub account.
2. Clone the repository to your local machine.
3. Make your changes and commit them to your local repository.
4. Push your changes to your GitHub repository.
5. Create a pull request to merge your changes into the main repository.

## License
The Somu Gym App is licensed under the MIT License. See `LICENSE` for details.