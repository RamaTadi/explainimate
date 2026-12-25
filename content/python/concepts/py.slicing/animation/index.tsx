import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.slicing',
  title: "Slicing sequences",
  assumes: 'Python 3',
  chapters: [{ slug: 'start-stop-step', title: "start, stop and step", load: () => import('./chapters/01-start-stop-step') }],
});
