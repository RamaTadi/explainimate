import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.random-forest',
  title: 'Random forest',
  assumes: 'decision trees and bagging',
  chapters: [{ slug: 'random-rows-random-features', title: 'Random rows, random features', load: () => import('./chapters/01-random-rows-random-features') }],
});
