import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.pickle-serialization',
  title: 'Pickling: saving Python objects to bytes',
  assumes: 'Python 3',
  chapters: [{ slug: 'flatten-store-rebuild', title: 'Flatten, store, rebuild', load: () => import('./chapters/01-flatten-store-rebuild') }],
});
