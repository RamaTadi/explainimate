import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.git-mental-model',
  title: 'Git: commits, branches, HEAD, three areas',
  assumes: 'Git on the command line',
  chapters: [{ slug: 'three-areas-and-labels', title: 'Three areas and moving labels', load: () => import('./chapters/01-three-areas-and-labels') }],
});
