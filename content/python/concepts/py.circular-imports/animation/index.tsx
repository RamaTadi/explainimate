import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.circular-imports',
  title: 'Import caching and circular imports',
  assumes: 'Python 3',
  chapters: [{ slug: 'the-half-loaded-module', title: 'The half-loaded module', load: () => import('./chapters/01-the-half-loaded-module') }],
});
