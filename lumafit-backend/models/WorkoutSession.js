import mongoose from 'mongoose';

const workoutSessionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['strength', 'yoga', 'cardio', 'hiit', 'explore']
  },
  title:    { type: String, required: true },
  duration: { type: Number, required: true },      // real elapsed seconds from timer
  totalExercises:     { type: Number },
  exercisesCompleted: { type: Number },
  exercises: [{
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
    name:       { type: String },
    duration:   { type: Number },
    completed:  { type: Boolean, default: false },
  }],
  caloriesBurned:  { type: Number, default: 0 },
  heartRate: {
    avg: { type: Number, default: null },
    max: { type: Number, default: null },
    min: { type: Number, default: null },
  },
  completedFully: { type: Boolean, default: false },
  date:           { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('WorkoutSession', workoutSessionSchema);