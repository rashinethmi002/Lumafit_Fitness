import dotenv from 'dotenv';
dotenv.config();


console.log("KEY =", process.env.OPENROUTER_API_KEY);

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import authRoutes from './routes/authRoutes.js';
import exerciseRoutes from './routes/exerciseRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import goalRoutes from './routes/weeklyGoalRoute.js';
import moodRoute from './routes/moodRoute.js';
import waterRoute from './routes/waterRoute.js';
import achievementRoute from './routes/achievementRoute.js';



const app = express();

app.use(cors());          // allows frontend to talk to backend
app.use(express.json());  // allows reading JSON from requests

// All auth routes
app.use('/api/auth', authRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/chat', chatRoutes);

app.use('/api/exercises', exerciseRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/goals', goalRoutes);

app.use('/api/mood', moodRoute);
app.use('/api/water', waterRoute);
app.use('/api/achievements', achievementRoute);


// Test route
app.get('/', (req, res) => res.send('LumaFit API Running ✅'));

// Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.log('❌ MongoDB error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));