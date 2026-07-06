import mongoose from 'mongoose';

const weeklyGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  weekStart: {
    type: Date,
    required: true,   // always store as Monday 00:00:00 UTC of that week
  },
  targetWorkouts: { type: Number, default: 0 },   // e.g. 5 sessions
  targetCalories: { type: Number, default: 0 },   // e.g. 2000 kcal
  targetMinutes:  { type: Number, default: 0 },   // e.g. 150 mins
}, { timestamps: true });

// one goal doc per user per week
weeklyGoalSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export default mongoose.model('WeeklyGoal', weeklyGoalSchema);