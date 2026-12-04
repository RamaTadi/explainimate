import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.slots',
  title: "__slots__",
  assumes: 'Python 3',
  chapters: [{ slug: 'fixed-fields', title: "Fixed fields instead of a dict", load: () => import('./chapters/01-fixed-fields') }],
});
