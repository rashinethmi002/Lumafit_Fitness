import WorkoutPage from './WorkoutPage';
import { Flame, Clock, Award } from 'lucide-react';


const config = {
  category:   'strength',
  accent:     '#7C3AED',
  badge:      'STRENGTH TRAINING',
  titleLine1: 'BUILD YOUR',
  titleLine2: 'POWER',
  heroImg:    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1400&q=80',
  chips: [
    { icon: <Flame size={13}/>,  label: '400–700 kcal/hr' },
    { icon: <Clock size={13}/>,  label: '30–50s per set'  },
    { icon: <Award size={13}/>,  label: 'All Levels'      },
  ],
  whyText: `Strength training builds lean muscle, boosts metabolism, and fortifies your
bones and joints. Whether training for aesthetics, performance or longevity,
resistance work is the single highest-return investment you can make in your
body. Each session creates microscopic muscle damage that heals back stronger.`,
  equipment: [
    'Barbell & Plates', 'Dumbbells', 'Pull-Up Bar',
    'Flat Bench', 'Cable Machine', 'Resistance Bands',
  ],
};

export default function Strength() {
  return <WorkoutPage config={config} />;
}