import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sliding-window-maximum',
  title: 'Sliding window maximum with a deque',
  assumes: 'Python 3; sliding windows; deques; Big-O notation',
  chapters: [{ slug: 'keep-the-candidates', title: 'Keep only the candidates', load: () => import('./chapters/01-keep-the-candidates') }],
});
