import express from 'express';
import Exercise from '../models/Exercise.js';

const router = express.Router();

// GET /api/exercises/explore
router.get('/explore', async (req, res) => {
  try {
    const categories = ['cardio', 'strength', 'yoga', 'hiit'];
    let exploreList = [];

    for (const cat of categories) {
      const exercises = await Exercise
        .find({ category: cat })
        .limit(2)
        .sort({ order: 1 });
      exploreList = [...exploreList, ...exercises];
    }

    res.status(200).json({
      success: true,
      category: 'explore',
      count: exploreList.length,
      exercises: exploreList
    });

  } catch (err) {
    console.error('Explore fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET /api/exercises/:category
router.get('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const validCategories = ['cardio', 'strength', 'yoga', 'hiit'];

    if (!validCategories.includes(category.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    const exercises = await Exercise
      .find({ category: category.toLowerCase() })
      .sort({ order: 1 });

    const pushUps = exercises.find(e => e.name === 'Push Ups');
    console.log('🧾 [EXERCISES] GET', { category: category.toLowerCase(), PushUpsImage: pushUps?.image, PushUpsId: pushUps?._id });


    if (!exercises.length) {
      return res.status(404).json({
        success: false,
        message: `No exercises found for: ${category}`
      });
    }

    res.status(200).json({
      success: true,
      category: category,
      count: exercises.length,
      exercises: exercises
    });

  } catch (err) {
    console.error('Exercise fetch error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

export default router;  