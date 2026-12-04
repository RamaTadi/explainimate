import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.packages',
  title: 'Packages and __init__.py',
  assumes: 'Python 3',
  chapters: [{ slug: 'folders-become-dotted-paths', title: 'Folders become dotted paths', load: () => import('./chapters/01-folders-become-dotted-paths') }],
});
