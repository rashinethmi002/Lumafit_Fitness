import WorkoutPage from './WorkoutPage';
import { Flame, Clock, Zap } from 'lucide-react';

const config = {
  category:   'hiit',
  accent:     '#F97316',
  badge:      'HIIT TRAINING',
  titleLine1: 'PUSH YOUR',
  titleLine2: 'LIMITS',
  heroImg:    'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=1400&q=80',
  chips: [
    { icon: <Flame size={13}/>, label: '600–900 kcal/hr' },
    { icon: <Clock size={13}/>, label: '30–45s per set'  },
    { icon: <Zap   size={13}/>, label: 'Intermediate+'   },
  ],
  whyText: `High-Intensity Interval Training maximises calorie burn in minimum time
through alternating all-out effort with brief recovery. HIIT triggers the
afterburn effect — your body continues burning calories for hours after the
session ends — making it the most time-efficient training method available.`,
  equipment: [
    'Kettlebell', 'Dumbbells', 'Plyo Box',
    'Battle Ropes (optional)', 'Open Space',
  ],
};

export default function Hiit() {
  return <WorkoutPage config={config} />;
}