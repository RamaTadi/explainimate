import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.default-arguments',
  title: 'Default parameter values',
  assumes: 'Python 3',
  chapters: [{ slug: 'the-default-fills-the-socket', title: 'The default fills the socket', load: () => import('./chapters/01-the-default-fills-the-socket') }],
});
