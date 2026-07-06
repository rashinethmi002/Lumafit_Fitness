import express from 'express';
import protect from '../middleware/authMiddleware.js';
import WorkoutSession from '../models/WorkoutSession.js';

const router = express.Router();

// Defines every badge and the rule that unlocks it.
// `check` receives { totalWorkouts, totalCalories, totalMinutes, streak, categoryCounts }
const BADGES = [
  {
    id: 'first-workout',
    label: 'First Step',
    description: 'Logged your first workout',
    check: (s) => s.totalWorkouts >= 1,
  },
  {
    id: 'ten-workouts',
    label: 'Getting Started',
    description: 'Completed 10 workouts',
    check: (s) => s.totalWorkouts >= 10,
  },
  {
    id: 'fifty-workouts',
    label: 'Dedicated',
    description: 'Completed 50 workouts',
    check: (s) => s.totalWorkouts >= 50,
  },
  {
    id: 'streak-3',
    label: 'On a Roll',
    description: '3-day streak',
    check: (s) => s.streak >= 3,
  },
  {
    id: 'streak-7',
    label: 'Week Warrior',
    description: '7-day streak',
    check: (s) => s.streak >= 7,
  },
  {
    id: 'streak-30',
    label: 'Unstoppable',
    description: '30-day streak',
    check: (s) => s.streak >= 30,
  },
  {
    id: 'calories-1000',
    label: 'Calorie Crusher',
    description: 'Burned 1,000 total calories',
    check: (s) => s.totalCalories >= 1000,
  },
  {
    id: 'calories-10000',
    label: 'Inferno',
    description: 'Burned 10,000 total calories',
    check: (s) => s.totalCalories >= 10000,
  },
  {
    id: 'minutes-300',
    label: 'Time Invested',
    description: 'Trained for 300 minutes total',
    check: (s) => s.totalMinutes >= 300,
  },
  {
    id: 'well-rounded',
    label: 'Well Rounded',
    description: 'Logged a session in every category',
    check: (s) => Object.keys(s.categoryCounts || {}).length >= 4,
  },
];

router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.user._id });

    const totalWorkouts = sessions.length;
    const totalCalories = sessions.reduce((sum, s) => sum + (s.caloriesBurned || 0), 0);
    const totalMinutes = sessions.reduce((sum, s) => sum + Math.round((s.duration || 0) / 60), 0);

    const categoryCounts = {};
    sessions.forEach((s) => {
      const cat = s.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    // streak: count consecutive days with at least one session, walking back from today
    const dayKeys = new Set(
      sessions.map((s) => new Date(s.date).toISOString().slice(0, 10))
    );
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    while (dayKeys.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const summary = { totalWorkouts, totalCalories, totalMinutes, streak, categoryCounts };

    const achievements = BADGES.map((b) => ({
      id: b.id,
      label: b.label,
      description: b.description,
      unlocked: b.check(summary),
    }));

    res.status(200).json({
      achievements,
      unlockedCount: achievements.filter((a) => a.unlocked).length,
      totalCount: achievements.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not compute achievements.', error: err.message });
  }
});

export default router;