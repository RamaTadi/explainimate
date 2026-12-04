import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.aliasing',
  title: "Aliasing and making a copy",
  assumes: 'Python 3',
  chapters: [{ slug: 'two-names-one-list', title: "Two names, one list", load: () => import('./chapters/01-two-names-one-list') }],
});
