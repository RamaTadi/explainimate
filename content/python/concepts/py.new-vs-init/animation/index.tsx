import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.new-vs-init',
  title: '__new__ vs __init__',
  assumes: 'Python 3',
  chapters: [{ slug: 'create-then-fill-in', title: 'Create, then fill in', load: () => import('./chapters/01-create-then-fill-in') }],
});
