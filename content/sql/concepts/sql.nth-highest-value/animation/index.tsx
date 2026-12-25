import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.nth-highest-value',
  title: 'Second and Nth highest value (three ways)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'three-ways', title: 'Three ways to the second highest', load: () => import('./chapters/01-three-ways') }],
});
