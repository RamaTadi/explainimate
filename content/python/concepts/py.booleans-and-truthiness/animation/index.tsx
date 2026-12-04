import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.booleans-and-truthiness',
  title: "Booleans, truthiness and short-circuiting",
  assumes: 'Python 3',
  chapters: [{ slug: 'the-truth-gate', title: "The truth gate", load: () => import('./chapters/01-the-truth-gate') }],
});
