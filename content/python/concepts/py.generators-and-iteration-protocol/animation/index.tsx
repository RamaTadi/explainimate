import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.generators-and-iteration-protocol',
  title: "Generators and yield",
  assumes: 'Python 3',
  chapters: [{ slug: 'pause-at-yield', title: "A function that pauses at yield", load: () => import('./chapters/01-pause-at-yield') }],
});
