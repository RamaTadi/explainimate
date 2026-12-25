import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.race-conditions-locks',
  title: 'Race conditions and locks',
  assumes: 'Python 3',
  chapters: [{ slug: 'lost-update', title: 'The lost update', load: () => import('./chapters/01-lost-update') }],
});
