import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.type-hints-deep',
  title: 'Typing: Optional, Union, generics and mypy',
  assumes: 'Python 3 with mypy installed',
  chapters: [{ slug: 'checker-vs-runtime', title: 'The checker reads, Python ignores', load: () => import('./chapters/01-checker-vs-runtime') }],
});
