import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.process-memory-layout',
  title: 'Memory layout of a process',
  assumes: 'a typical process on a general-purpose OS; C-like code to make memory visible',
  chapters: [{ slug: 'four-regions', title: 'Four regions', load: () => import('./chapters/01-four-regions') }],
});
