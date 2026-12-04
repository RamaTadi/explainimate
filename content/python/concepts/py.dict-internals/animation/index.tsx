import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dict-internals',
  title: "How a dict works",
  assumes: 'Python 3',
  chapters: [{ slug: 'hash-to-slot', title: "From key to slot", load: () => import('./chapters/01-hash-to-slot') }],
});
