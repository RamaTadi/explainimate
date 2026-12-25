import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.garbage-collection-basics',
  title: 'Garbage collection: reachability and reclaim',
  assumes: 'A garbage-collected language such as Python, Java or Go',
  chapters: [{ slug: 'mark-and-sweep', title: 'Mark from the roots, sweep the rest', load: () => import('./chapters/01-mark-and-sweep') }],
});
