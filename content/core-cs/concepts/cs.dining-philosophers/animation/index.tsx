import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dining-philosophers',
  title: 'Dining philosophers',
  assumes: 'Python 3 threads and locks',
  chapters: [{ slug: 'five-forks', title: 'Five forks, one cycle', load: () => import('./chapters/01-five-forks') }],
});
