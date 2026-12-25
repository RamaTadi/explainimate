import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.python-memory-model-refcount-gc',
  title: "Reference counting",
  assumes: 'Python 3',
  chapters: [{ slug: 'count-to-zero', title: "Reference counting", load: () => import('./chapters/01-count-to-zero') }],
});
