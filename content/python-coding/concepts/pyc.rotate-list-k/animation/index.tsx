import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.rotate-list-k',
  title: "Rotate a list to the right by k places",
  assumes: 'Python 3',
  chapters: [{ slug: 'cut-and-swap', title: "Rotate a list to the right by k places", load: () => import('./chapters/01-cut-and-swap') }],
});
