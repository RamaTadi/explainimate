import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.thrashing',
  title: 'Thrashing',
  assumes: 'a general-purpose OS with paged virtual memory',
  chapters: [{ slug: 'too-many-processes', title: 'Too many processes', load: () => import('./chapters/01-too-many-processes') }],
});
