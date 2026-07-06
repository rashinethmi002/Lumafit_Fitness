import WorkoutPage from './WorkoutPage';
import { Flame, Clock, Zap } from 'lucide-react';

const config = {
  category:   'cardio',
  accent:     '#EF4444',
  badge:      'CARDIO TRAINING',
  titleLine1: 'BURN',
  titleLine2: 'CALORIES',
  heroImg:    'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=1400&q=80',
  chips: [
    { icon: <Flame size={13}/>, label: '500–900 kcal/hr' },
    { icon: <Clock size={13}/>, label: '30–60s per set'  },
    { icon: <Zap   size={13}/>, label: 'All Levels'      },
  ],
  whyText: `Cardio exercise strengthens your heart, improves lung capacity and burns
calories efficiently. Regular cardiovascular training reduces the risk of
chronic disease, elevates mood through endorphin release, and builds the
aerobic base that makes every other workout feel easier.`,
  equipment: [
    'Jump Rope', 'Plyo Box', 'Open Space',
    'Treadmill (optional)', 'Resistance Bands',
  ],
};

export default function Cardio() {
  return <WorkoutPage config={config} />;
}