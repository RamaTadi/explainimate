import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.docstrings-type-hints',
  title: 'Docstrings and type hints',
  assumes: 'Python 3',
  chapters: [{ slug: 'labels-not-locks', title: 'Labels, not locks', load: () => import('./chapters/01-labels-not-locks') }],
});
