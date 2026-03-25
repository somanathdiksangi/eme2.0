# GymMaster

## Overview
GymMaster is a sleek and modern web application designed for fitness enthusiasts and gym-goers who want to explore gym equipment, view exercise tutorials, and book premium sessions. The app provides a comprehensive catalog of equipment and exercises, along with a premium booking feature for personalized sessions. With an emphasis on a premium user interface and user experience, GymMaster offers a visually appealing and intuitive platform for users to enhance their fitness journey.

## Target Audience
- **Primary**: Fitness enthusiasts and gym members who want to explore equipment and exercises with a premium feel.
- **Secondary**: Personal trainers and gym owners looking to manage schedules and offer premium booking options.

## Core Features

### 1. Explore Equipment
**What it does**: Users can browse a detailed catalog of all gym equipment available, complete with descriptions, images, and usage instructions.  
**User benefit**: Helps users familiarize themselves with the equipment, enhancing their confidence and effectiveness in workouts.

### 2. View Exercise Tutorials
**What it does**: Provides a library of exercise tutorials categorized by muscle groups and equipment used, including video demonstrations and step-by-step instructions.  
**User benefit**: Enables users to learn new exercises safely and effectively, improving their workout routines.

### 3. Premium Booking
**What it does**: Allows users to book premium sessions with personal trainers for specialized guidance and personalized workout plans.  
**User benefit**: Offers users personalized attention and tailored fitness plans to achieve their fitness goals more effectively.

### 4. Membership Management
**What it does**: Users can manage their membership details, track subscription status, and upgrade to premium plans directly from the app.  
**User benefit**: Provides a convenient way for users to manage their gym memberships and access premium features.

### 5. Interactive Gym Map
**What it does**: Features an interactive map of the gym layout, helping users locate equipment and amenities easily.  
**User benefit**: Enhances user experience by simplifying navigation within the gym, saving time and effort.

## Technical Stack
- **Frontend**: React 18 + TailwindCSS + Lucide Icons
- **Backend**: FastAPI (Python)
- **Database**: JSON file storage (upgradeable to MongoDB)
- **Auth**: JWT tokens (if needed)
- **Deployment**: Local development → Vercel + Railway

## User Flows

### Main Flow
```
[Explore Equipment] → [View Exercise Tutorials] → [Premium Booking] → [Membership Management] → [Interactive Gym Map]
```

### Account Flow (if applicable)
```
Sign Up → Login → Dashboard → Explore Equipment / View Tutorials / Book Sessions
```

## Data Models

| Model     | Key Fields                                          |
|-----------|-----------------------------------------------------|
| Equipment | id, name, description, images, usage_instructions   |
| Exercise  | id, name, muscle_group, equipment_used, video_url   |
| Booking   | id, user_id, trainer_id, session_date, status       |
| User      | id, name, email, membership_status, premium         |

## Pages & Components

| Page        | Purpose                         | Key Components                           |
|-------------|---------------------------------|------------------------------------------|
| /           | Landing/Home                    | EquipmentCatalog, FeaturedExercises      |
| /equipment  | Explore Equipment               | EquipmentList, EquipmentDetail           |
| /exercises  | View Exercise Tutorials         | ExerciseList, ExerciseDetail             |
| /bookings   | Premium Booking                 | BookingForm, SessionCalendar             |
| /membership | Membership Management           | MembershipDetails, UpgradeOptions        |
| /map        | Interactive Gym Map             | GymMap, EquipmentLocator                 |

## Design Direction
- **Theme**: Dark with sleek, modern aesthetics
- **Primary Color**: #2E4053
- **Secondary Color**: #D4AC0D
- **Accent Color**: #A93226
- **Style**: Modern minimal with a premium touch
- **Typography**: Use Inter or Poppins from Google Fonts

## MVP Timeline
- **Phase 1** (Days 1-2): Core functionality – Explore Equipment, View Exercise Tutorials
- **Phase 2** (Days 3-4): Secondary features – Premium Booking, Membership Management, Interactive Gym Map

GymMaster aims to provide a seamless and luxurious experience for users to discover, learn, and engage with the world of fitness through an advanced digital platform.