import express from 'express';
import protect from '../middleware/authMiddleware.js';
import WaterIntake from '../models/WaterIntake.js';

const router = express.Router();

function todayKey() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getOrCreateToday(userId) {
  const date = todayKey();
  let doc = await WaterIntake.findOne({ user: userId, date });
  if (!doc) {
    doc = await WaterIntake.create({ user: userId, date, glasses: 0 });
  }
  return doc;
}

// GET /api/water/today
router.get('/today', protect, async (req, res) => {
  try {
    const doc = await getOrCreateToday(req.user._id);
    res.status(200).json({ water: doc });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch water intake.', error: err.message });
  }
});

// POST /api/water/add -> +1 glass (or custom amount)
router.post('/add', protect, async (req, res) => {
  try {
    const amount = Number.isFinite(req.body?.amount) ? req.body.amount : 1;
    const doc = await getOrCreateToday(req.user._id);
    doc.glasses = Math.max(0, doc.glasses + amount);
    await doc.save();
    res.status(200).json({ water: doc });
  } catch (err) {
    res.status(500).json({ message: 'Could not update water intake.', error: err.message });
  }
});

// POST /api/water/remove -> -1 glass
router.post('/remove', protect, async (req, res) => {
  try {
    const doc = await getOrCreateToday(req.user._id);
    doc.glasses = Math.max(0, doc.glasses - 1);
    await doc.save();
    res.status(200).json({ water: doc });
  } catch (err) {
    res.status(500).json({ message: 'Could not update water intake.', error: err.message });
  }
});

export default router;