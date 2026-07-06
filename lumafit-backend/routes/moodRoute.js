import express from 'express';
import protect from '../middleware/authMiddleware.js';
import Mood from '../models/Mood.js';

const router = express.Router();

function startOfDay(d) {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfDay(d) {
  const date = new Date(d);
  date.setHours(23, 59, 59, 999);
  return date;
}

// POST /api/mood  -> set/update today's mood
router.post('/', protect, async (req, res) => {
  try {
    const { mood } = req.body;
    const allowed = ['great', 'good', 'okay', 'low', 'rough'];
    if (!allowed.includes(mood)) {
      return res.status(400).json({ message: 'Invalid mood value.' });
    }

    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    let entry = await Mood.findOne({
      user: req.user._id,
      date: { $gte: todayStart, $lte: todayEnd },
    });

    if (entry) {
      entry.mood = mood;
      entry.date = new Date();
      await entry.save();
    } else {
      entry = await Mood.create({ user: req.user._id, mood });
    }

    res.status(200).json({ mood: entry });
  } catch (err) {
    res.status(500).json({ message: 'Could not save mood.', error: err.message });
  }
});

// GET /api/mood/today
router.get('/today', protect, async (req, res) => {
  try {
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());

    const entry = await Mood.findOne({
      user: req.user._id,
      date: { $gte: todayStart, $lte: todayEnd },
    });

    res.status(200).json({ mood: entry || null });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch today\u2019s mood.', error: err.message });
  }
});

// GET /api/mood/history -> last 7 days
router.get('/history', protect, async (req, res) => {
  try {
    const sevenDaysAgo = startOfDay(new Date(Date.now() - 6 * 86400000));

    const entries = await Mood.find({
      user: req.user._id,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: 1 });

    res.status(200).json({ history: entries });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch mood history.', error: err.message });
  }
});

export default router;