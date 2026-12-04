import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.lists',
  title: "Lists",
  assumes: 'Python 3',
  chapters: [{ slug: 'numbered-slots', title: "A row of numbered slots", load: () => import('./chapters/01-numbered-slots') }],
});
