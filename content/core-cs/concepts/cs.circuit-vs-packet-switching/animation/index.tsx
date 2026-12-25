import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.circuit-vs-packet-switching',
  title: 'Circuit vs packet switching',
  assumes: 'Computer networking basics',
  chapters: [{ slug: 'reserved-line-or-shared-roads', title: 'A reserved line or shared roads', load: () => import('./chapters/01-reserved-line-or-shared-roads') }],
});
