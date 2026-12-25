import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.lru-cache',
  title: "Build an LRU cache with get and put",
  assumes: 'Python 3',
  chapters: [{ slug: 'oldest-to-newest', title: "Build an LRU cache with get and put", load: () => import('./chapters/01-oldest-to-newest') }],
});
