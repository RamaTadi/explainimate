import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.interview-approach',
  title: 'How to tackle an unseen problem (brute force to optimal)',
  assumes: 'Python 3; Big-O notation',
  chapters: [{ slug: 'brute-force-to-optimal', title: 'Brute force to optimal', load: () => import('./chapters/01-brute-force-to-optimal') }],
});
