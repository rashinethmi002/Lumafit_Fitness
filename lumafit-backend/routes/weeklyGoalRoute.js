import express from 'express';
import WeeklyGoal from '../models/WeeklyGoal.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// ── helper: get Monday 00:00:00 UTC of the week containing `date` ──
function getWeekStart(date = new Date()) {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}


// ──────────────────────────────────────────────
//  GET /api/goals/weekly
//  Get current week's goals for logged-in user
// ──────────────────────────────────────────────
router.get('/weekly', protect, async (req, res) => {
  try {
    const weekStart = getWeekStart();

    const goal = await WeeklyGoal.findOne({
      userId:    req.user._id,
      weekStart: weekStart,
    }).lean();

    // return defaults if no goal set yet for this week
    if (!goal) {
      return res.status(200).json({
        success: true,
        goal: {
          targetWorkouts: 0,
          targetCalories: 0,
          targetMinutes:  0,
          weekStart:      weekStart.toISOString(),
          isDefault:      true,   // frontend can use this to prompt user to set goals
        },
      });
    }

    res.status(200).json({ success: true, goal });
  } catch (err) {
    console.error('Weekly goal fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});


// ──────────────────────────────────────────────
//  POST /api/goals/weekly
//  Create or update current week's goals
// ──────────────────────────────────────────────
router.post('/weekly', protect, async (req, res) => {
  try {
    const { targetWorkouts, targetCalories, targetMinutes } = req.body;
    const weekStart = getWeekStart();

    // upsert — create if not exists, update if exists
    const goal = await WeeklyGoal.findOneAndUpdate(
      { userId: req.user._id, weekStart },
      {
        $set: {
          targetWorkouts: targetWorkouts ?? 0,
          targetCalories: targetCalories ?? 0,
          targetMinutes:  targetMinutes  ?? 0,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ success: true, goal });
  } catch (err) {
    console.error('Weekly goal save error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});


// ──────────────────────────────────────────────
//  GET /api/goals/weekly/history
//  Last 8 weeks of goals (for progress charts)
// ──────────────────────────────────────────────
router.get('/weekly/history', protect, async (req, res) => {
  try {
    const eightWeeksAgo = getWeekStart(new Date(Date.now() - 8 * 7 * 86400000));

    const goals = await WeeklyGoal
      .find({
        userId:    req.user._id,
        weekStart: { $gte: eightWeeksAgo },
      })
      .sort({ weekStart: -1 })
      .lean();

    res.status(200).json({ success: true, count: goals.length, goals });
  } catch (err) {
    console.error('Weekly goal history error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});


export default router;