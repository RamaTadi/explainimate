import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.modules-imports',
  title: 'Modules, packages and import',
  assumes: 'Python 3',
  chapters: [{ slug: 'find-run-once-bind', title: 'Find, run once, bind a name', load: () => import('./chapters/01-find-run-once-bind') }],
});
