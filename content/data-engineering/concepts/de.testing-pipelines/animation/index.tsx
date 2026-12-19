import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.testing-pipelines',
  title: 'Testing pipelines (unit, data tests, staging env)',
  assumes: 'Python 3 with pytest, and SQL',
  chapters: [{ slug: 'three-layers', title: 'Three layers of tests', load: () => import('./chapters/01-three-layers') }],
});
