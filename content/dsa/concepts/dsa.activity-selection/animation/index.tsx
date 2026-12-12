import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.activity-selection',
  title: 'Interval scheduling by earliest finish',
  assumes: 'Python 3; greedy algorithms and intervals',
  chapters: [{ slug: 'earliest-finish', title: 'Take the earliest finisher', load: () => import('./chapters/01-earliest-finish') }],
});
