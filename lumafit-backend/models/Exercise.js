import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name:           { type: String, required: true },
  category:       { 
    type: String, 
    required: true,
    enum: ['strength', 'yoga', 'cardio', 'hiit']
  },
  icon:           { type: String },
  duration:       { type: Number, required: true },
  caloriesPerMin: { type: Number },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  description:    { type: String },
  muscleGroup:    { type: String },
  image:          { type: String },   // ✅ unique Unsplash URL per exercise
  order:          { type: Number },
}, { timestamps: true });

export default mongoose.model('Exercise', exerciseSchema);