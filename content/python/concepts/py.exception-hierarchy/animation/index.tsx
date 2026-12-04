import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.exception-hierarchy',
  title: 'Exception hierarchy: Exception vs BaseException',
  assumes: 'Python 3',
  chapters: [{ slug: 'catching-a-branch', title: 'Catching a branch of the tree', load: () => import('./chapters/01-catching-a-branch') }],
});
