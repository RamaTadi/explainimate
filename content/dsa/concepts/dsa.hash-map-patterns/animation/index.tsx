import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-map-patterns',
  title: 'Complement lookup (the Two Sum pattern)',
  assumes: 'Python 3; hash map lookups are O(1) on average',
  chapters: [{ slug: 'look-back-for-the-complement', title: 'Look back for the complement', load: () => import('./chapters/01-look-back-for-the-complement') }],
});
