import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.count-null-handling',
  title: "Find the sold and unsold share when prices are NULL",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'null-share', title: "Find the sold and unsold share when prices are NULL", load: () => import('./chapters/01-null-share') }],
});
