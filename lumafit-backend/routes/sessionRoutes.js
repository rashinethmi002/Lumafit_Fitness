import express from 'express';
import WorkoutSession from '../models/WorkoutSession.js';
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

// ── helper: calculate active streak ──
function calcStreak(sessions) {
  if (!sessions.length) return 0;

  const days = [...new Set(
    sessions.map(s => new Date(s.date).toISOString().slice(0, 10))
  )].sort().reverse();

  const today     = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  if (days[0] !== today && days[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]);
    const curr = new Date(days[i]);
    const diffDays = Math.round((prev - curr) / 86400000);
    if (diffDays === 1) { streak++; } else { break; }
  }
  return streak;
}


// ─────────────────────────────
// POST /api/sessions
// ─────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const {
      category,
      title,
      duration,
      exercises,
      caloriesBurned,
      heartRate,
      completedFully
    } = req.body;

    if (!category || !title || duration === undefined) {
      return res.status(400).json({
        success: false,
        message: 'category, title, and duration are all required'
      });
    }

    const exercisesCompleted = exercises
      ? exercises.filter(e => e.completed).length
      : 0;

    // ── Auto-calculate heart rate if not provided ──
    // Formula: estimated from calories burned per minute
    // intensity = cal/min, then mapped to a heart rate range (60–185 bpm)
    let computedHeartRate = heartRate || { avg: null, max: null, min: null };

    if (!heartRate?.avg && caloriesBurned && duration) {
      const durationMinutes = duration / 60;
      const calPerMin       = caloriesBurned / durationMinutes;

      // calPerMin typically ranges 3 (light) to 15 (intense)
      // map that to bpm range 90–175
      const intensity = Math.min(Math.max(calPerMin / 15, 0), 1); // 0 to 1
      const avgBpm    = Math.round(90 + intensity * 85);   // 90–175
      const maxBpm    = Math.round(avgBpm * 1.15);         // ~15% above avg
      const minBpm    = Math.round(avgBpm * 0.85);         // ~15% below avg

      computedHeartRate = {
        avg: avgBpm,
        max: maxBpm,
        min: minBpm,
      };
    }

    console.log('[DEV] POST /api/sessions received duration:', duration);
    const session = await WorkoutSession.create({
      userId: req.user._id,
      category,
      title,
      duration,
      totalExercises:     exercises ? exercises.length : 0,
      exercisesCompleted,
      exercises:          exercises || [],
      caloriesBurned:     caloriesBurned || 0,
      heartRate:          computedHeartRate,
      completedFully:     completedFully || false,
    });

    res.status(201).json({ success: true, message: 'Session saved!', session });

  } catch (err) {
    console.error('Session save error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});
// ─────────────────────────────
// GET /api/sessions
// ─────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await WorkoutSession
      .find({ userId: req.user._id })
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: sessions.length, sessions });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─────────────────────────────
// GET /api/sessions/stats
// ─────────────────────────────
router.get('/stats', protect, async (req, res) => {
  try {
    const userId    = req.user._id;
    const weekStart = getWeekStart();
    const weekEnd   = new Date(weekStart);
    weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

    // ── today boundaries ──
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setUTCHours(23, 59, 59, 999);

    // all sessions for streak + all-time totals
    const allSessions = await WorkoutSession
      .find({ userId })
      .select('date duration caloriesBurned heartRate')
      .lean();

    // this week only
    const weeklySessions = await WorkoutSession
      .find({ userId, date: { $gte: weekStart, $lt: weekEnd } })
      .select('duration caloriesBurned')
      .lean();

    // ── today only ──
    const todaySessions = await WorkoutSession
      .find({ userId, date: { $gte: todayStart, $lte: todayEnd } })
      .select('duration caloriesBurned heartRate exercisesCompleted')
      .lean();

    // ── all-time ──
    const workoutsDone   = allSessions.length;
    const timeTrained    = allSessions.reduce((s, w) => s + (w.duration       || 0), 0);
    const caloriesBurned = allSessions.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
    const activeStreak   = calcStreak(allSessions);

    // ── this week ──
    const weeklyWorkouts = weeklySessions.length;
    const weeklyCalories = weeklySessions.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
    const weeklySeconds  = weeklySessions.reduce((s, w) => s + (w.duration || 0), 0);
    const weeklyMinutes  = Math.floor(weeklySeconds / 60);

    // ── today ──
    const todaySeconds   = todaySessions.reduce((s, w) => s + (w.duration || 0), 0);
    const todayMinutes   = Math.floor(todaySeconds / 60);
    const todayCalories  = todaySessions.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
    // IMPORTANT: Workout page saves 1 POST per completed exercise.
    // However, we still guard against duplicate sessions by counting UNIQUE exercise titles saved today.
    // This prevents dashboard numbers from jumping (e.g., 4→6 after doing 1 more exercise).
    const todayExercisesDone = new Set(
      todaySessions.flatMap(s => {
        const titles = [];
        // Prefer exercises.completed items if present
        if (Array.isArray(s.exercises)) {
          for (const ex of s.exercises) {
            if (ex && ex.completed) titles.push(ex.name);
          }
        }
        return titles;
      })
    ).size;

    // today's avg heart rate — average across all today's sessions
    const todayHrSessions = todaySessions.filter(w => w.heartRate?.avg);
    const todayHeartRate  = todayHrSessions.length
      ? Math.round(
          todayHrSessions.reduce((s, w) => s + w.heartRate.avg, 0) / todayHrSessions.length
        )
      : null;

    res.status(200).json({
      success: true,
      stats: {
        workoutsDone,
        timeTrained,
        caloriesBurned,
        activeStreak,
        // ── today (for hero cards) ──
        today: {
          minutesTrained: todayMinutes,
          secondsTrained: todaySeconds,
          caloriesBurned: todayCalories,
          heartRate:      todayHeartRate,   // null if no workout today
          // Keep subtitle/value consistent by using the same metric as exercisesDone
          workoutsDone:   todayExercisesDone,
          exercisesDone:  todayExercisesDone,

        },
        // ── this week (for activity ring + chart) ──
        weekly: {
          workoutsDone:   weeklyWorkouts,
          caloriesBurned: weeklyCalories,
          minutesTrained: weeklyMinutes,
          secondsTrained: weeklySeconds,
          weekStart:      weekStart.toISOString(),
        },
      },
    });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});


// ─────────────────────────────
// DELETE /api/sessions/:id
// ─────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const session = await WorkoutSession.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    await session.deleteOne();
    res.status(200).json({ success: true, message: 'Session deleted' });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});


export default router;