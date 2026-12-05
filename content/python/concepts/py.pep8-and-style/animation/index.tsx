import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.pep8-and-style',
  title: 'PEP 8 and Pythonic style',
  assumes: 'Python 3',
  chapters: [{ slug: 'restyle', title: 'Same code, easier to read', load: () => import('./chapters/01-restyle') }],
});
