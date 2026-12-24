import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.cohort-retention',
  title: "Calculate monthly retention by signup cohort",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'retention-grid', title: "Who came back one and two months later", load: () => import('./chapters/01-retention-grid') }],
});
