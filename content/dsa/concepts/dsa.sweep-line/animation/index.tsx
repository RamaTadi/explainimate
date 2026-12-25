import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sweep-line',
  title: 'Sweep line over interval events',
  assumes: 'Python 3; intervals and sorting; Big-O notation',
  chapters: [{ slug: 'count-what-is-open', title: 'Count what is open', load: () => import('./chapters/01-count-what-is-open') }],
});
