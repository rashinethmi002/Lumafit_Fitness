import WorkoutPage from './WorkoutPage';
import { Wind, Clock, Heart } from 'lucide-react';

const config = {
  category:   'yoga',
  accent:     '#8B5CF6',
  badge:      'YOGA & FLEXIBILITY',
  titleLine1: 'FIND YOUR',
  titleLine2: 'BALANCE',
  heroImg:    'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1400&q=80',
  chips: [
    { icon: <Wind  size={13}/>, label: '150–300 kcal/hr' },
    { icon: <Clock size={13}/>, label: '30–60s per pose'  },
    { icon: <Heart size={13}/>, label: 'All Levels'       },
  ],
  whyText: `Yoga builds flexibility, balance and functional strength simultaneously.
A consistent practice relieves chronic tension, corrects postural imbalances
caused by desk work, and trains the mind-body connection that elevates
performance in every other sport or physical activity you do.`,
  equipment: [
    'Yoga Mat', 'Yoga Blocks (x2)', 'Yoga Strap',
    'Bolster (optional)', 'Open Floor Space',
  ],
};

export default function Yoga() {
  return <WorkoutPage config={config} />;
}