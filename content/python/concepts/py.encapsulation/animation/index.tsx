import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.encapsulation',
  title: 'Encapsulation and _private / __mangled names',
  assumes: 'Python 3',
  chapters: [{ slug: 'private-by-agreement', title: 'Private by agreement', load: () => import('./chapters/01-private-by-agreement') }],
});
