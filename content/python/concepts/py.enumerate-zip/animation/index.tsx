import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.enumerate-zip',
  title: "enumerate and zip",
  assumes: 'Python 3',
  chapters: [{ slug: 'pairs-into-a-loop', title: "Pairs into a loop", load: () => import('./chapters/01-pairs-into-a-loop') }],
});
