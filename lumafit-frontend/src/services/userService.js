// 

// src/services/userService.js
export const userService = {
  getUserData: async (isLoggedIn) => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        if (isLoggedIn) {
          resolve({
            workouts: 24,
            calories: 2450,
            hydration: 6,
            streak: 7,
            activeDays: 18,
            weeklyProgress: [68, 74, 62, 88, 79, 71, 82],
            focusAreas: [
              { name: 'Lower Body', progress: 75, color: '#7c3aed' },
              { name: 'Core Strength', progress: 60, color: '#f97316' },
              { name: 'Flexibility', progress: 45, color: '#06b6d4' },
              { name: 'Weight Loss', progress: 80, color: '#22c55e' },
              { name: 'Toning', progress: 55, color: '#ec489a' }
            ],
            todayWorkouts: [
              { name: 'Lower Body Strength', duration: '20 min', level: 'Intermediate', icon: '🦵' },
              { name: 'Core & Abs Burn', duration: '15 min', level: 'Beginner', icon: '🔥' },
              { name: 'Full Body Stretch', duration: '10 min', level: 'All Level', icon: '🧘' }
            ]
          });
        } else {
          resolve({
            workouts: 0,
            calories: 0,
            hydration: 0,
            streak: 0,
            activeDays: 0,
            weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
            focusAreas: [],
            todayWorkouts: []
          });
        }
      }, 500);
    });
  }
};