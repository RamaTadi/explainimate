import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.properties',
  title: '@property getters and setters',
  assumes: 'Python 3',
  chapters: [{ slug: 'an-attribute-that-runs-code', title: 'An attribute that runs code', load: () => import('./chapters/01-an-attribute-that-runs-code') }],
});
