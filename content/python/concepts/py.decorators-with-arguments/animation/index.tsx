import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.decorators-with-arguments',
  title: 'Decorators with arguments; functools.wraps',
  assumes: 'Python 3',
  chapters: [{ slug: 'three-layer-onion', title: 'A three-layer onion', load: () => import('./chapters/01-three-layer-onion') }],
});
