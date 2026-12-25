import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mutable-default-args',
  title: "Mutable default arguments",
  assumes: 'Python 3',
  chapters: [{ slug: 'default-created-once', title: "The default is created once", load: () => import('./chapters/01-default-created-once') }],
});
