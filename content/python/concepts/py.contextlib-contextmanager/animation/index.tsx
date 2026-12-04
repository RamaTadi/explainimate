import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.contextlib-contextmanager',
  title: "@contextmanager: a context manager from a generator",
  assumes: 'Python 3',
  chapters: [{ slug: 'generator-context-manager', title: "Setup, yield, cleanup", load: () => import('./chapters/01-generator-context-manager') }],
});
