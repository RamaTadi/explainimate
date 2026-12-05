import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.singleton-pattern',
  title: 'Singleton: one instance only',
  assumes: 'Python 3',
  chapters: [{ slug: 'same-object-every-time', title: 'The same object every time', load: () => import('./chapters/01-same-object-every-time') }],
});
