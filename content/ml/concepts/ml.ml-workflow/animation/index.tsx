import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.ml-workflow',
  title: "The ML project workflow, with a baseline first",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'loop', title: "Seven steps, one loop", load: () => import('./chapters/01-loop') }],
});
