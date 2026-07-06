import mongoose from 'mongoose';

const moodSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mood: {
    type: String,
    enum: ['great', 'good', 'okay', 'low', 'rough'],
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

// one mood entry per user per calendar day — store a normalized day key
moodSchema.index({ user: 1, date: 1 });

export default mongoose.model('Mood', moodSchema);