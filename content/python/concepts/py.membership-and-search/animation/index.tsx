import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.membership-and-search',
  title: 'in, index and count',
  assumes: 'Python 3',
  chapters: [{ slug: 'scan-or-jump', title: 'Scan or jump', load: () => import('./chapters/01-scan-or-jump') }],
});
