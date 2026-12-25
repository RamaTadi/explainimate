import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.none',
  title: "None and \"no value\"",
  assumes: 'Python 3',
  chapters: [{ slug: 'no-value', title: "None means no value", load: () => import('./chapters/01-no-value') }],
});
