import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.functions',
  title: 'Defining and calling functions',
  assumes: 'Python 3',
  chapters: [{ slug: 'into-the-box-and-back', title: 'Into the box and back', load: () => import('./chapters/01-into-the-box-and-back') }],
});
