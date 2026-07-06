import mongoose from 'mongoose';

const waterIntakeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  glasses: {
    type: Number,
    default: 0,
    min: 0,
  },
});

// one document per user per day
waterIntakeSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('WaterIntake', waterIntakeSchema);