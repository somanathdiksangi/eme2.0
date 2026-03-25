export const equipment = [
  {
    id: 'eq1',
    name: 'Treadmill',
    description: 'A high-quality treadmill for cardiovascular workouts.',
    images: ['/images/treadmill1.jpg', '/images/treadmill2.jpg'],
    usage_instructions: 'Start with a gentle jog, gradually increasing speed.'
  },
  {
    id: 'eq2',
    name: 'Dumbbells',
    description: 'A set of dumbbells ranging from 5 to 50 lbs.',
    images: ['/images/dumbbells1.jpg', '/images/dumbbells2.jpg'],
    usage_instructions: 'Use for strength training exercises like curls and presses.'
  },
  {
    id: 'eq3',
    name: 'Bench Press',
    description: 'A sturdy bench press for upper body strength training.',
    images: ['/images/benchpress1.jpg', '/images/benchpress2.jpg'],
    usage_instructions: 'Lie down on the bench and press the barbell upwards.'
  },
  {
    id: 'eq4',
    name: 'Rowing Machine',
    description: 'A rowing machine for full-body workouts.',
    images: ['/images/rowingmachine1.jpg', '/images/rowingmachine2.jpg'],
    usage_instructions: 'Use the handle to simulate rowing on water.'
  },
  {
    id: 'eq5',
    name: 'Stationary Bike',
    description: 'A stationary bike for cardiovascular training.',
    images: ['/images/stationarybike1.jpg', '/images/stationarybike2.jpg'],
    usage_instructions: 'Pedal at a steady pace and adjust resistance as needed.'
  },
  {
    id: 'eq6',
    name: 'Pull-up Bar',
    description: 'A pull-up bar for upper body and core exercises.',
    images: ['/images/pullupbar1.jpg', '/images/pullupbar2.jpg'],
    usage_instructions: 'Perform pull-ups by gripping the bar and lifting your body.'
  }
];

export const exercises = [
  {
    id: 'ex1',
    name: 'Push-up',
    muscle_group: 'Chest, Triceps, Shoulders',
    equipment_used: 'Bodyweight',
    video_url: 'https://example.com/pushup-tutorial'
  },
  {
    id: 'ex2',
    name: 'Squat',
    muscle_group: 'Legs, Glutes',
    equipment_used: 'Bodyweight, Dumbbells',
    video_url: 'https://example.com/squat-tutorial'
  },
  {
    id: 'ex3',
    name: 'Bench Press',
    muscle_group: 'Chest, Triceps, Shoulders',
    equipment_used: 'Barbell, Bench',
    video_url: 'https://example.com/benchpress-tutorial'
  },
  {
    id: 'ex4',
    name: 'Deadlift',
    muscle_group: 'Back, Legs',
    equipment_used: 'Barbell',
    video_url: 'https://example.com/deadlift-tutorial'
  },
  {
    id: 'ex5',
    name: 'Pull-up',
    muscle_group: 'Back, Biceps',
    equipment_used: 'Pull-up Bar',
    video_url: 'https://example.com/pullup-tutorial'
  },
  {
    id: 'ex6',
    name: 'Plank',
    muscle_group: 'Core',
    equipment_used: 'Bodyweight',
    video_url: 'https://example.com/plank-tutorial'
  }
];

export const bookings = [
  {
    id: 'bk1',
    user_id: 'u1',
    trainer_id: 't1',
    session_date: '2023-11-10T10:00:00',
    status: 'Confirmed'
  },
  {
    id: 'bk2',
    user_id: 'u2',
    trainer_id: 't2',
    session_date: '2023-11-12T14:00:00',
    status: 'Pending'
  },
  {
    id: 'bk3',
    user_id: 'u3',
    trainer_id: 't1',
    session_date: '2023-11-15T09:00:00',
    status: 'Cancelled'
  }
];

export const users = [
  {
    id: 'u1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    membership_status: 'Premium',
    premium: true
  },
  {
    id: 'u2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    membership_status: 'Basic',
    premium: false
  },
  {
    id: 'u3',
    name: 'Alice Johnson',
    email: 'alice.johnson@example.com',
    membership_status: 'Premium',
    premium: true
  }
];