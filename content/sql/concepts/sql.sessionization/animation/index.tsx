import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.sessionization',
  title: 'Sessionization: cutting events into sessions by gaps',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'flag-then-running-sum', title: 'Flag the long gaps, then count them', load: () => import('./chapters/01-flag-then-running-sum') }],
});
