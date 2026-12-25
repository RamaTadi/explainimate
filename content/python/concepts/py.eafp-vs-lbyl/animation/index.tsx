import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.eafp-vs-lbyl',
  title: 'EAFP vs LBYL',
  assumes: 'Python 3',
  chapters: [{ slug: 'check-or-try', title: 'Check first, or just try?', load: () => import('./chapters/01-check-or-try') }],
});
