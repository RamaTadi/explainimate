import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.big-o-vs-theta-omega',
  title: 'Big-O vs Big-Theta vs Big-Omega',
  assumes: 'Big-O; best, average and worst case',
  chapters: [{ slug: 'ceiling-floor-sandwich', title: 'Ceiling, floor and sandwich', load: () => import('./chapters/01-ceiling-floor-sandwich') }],
});
