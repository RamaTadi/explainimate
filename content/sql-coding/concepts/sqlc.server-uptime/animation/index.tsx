import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.server-uptime',
  title: "Total server uptime from start and stop events",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'pair-start-stop', title: "Total server uptime from start and stop events", load: () => import('./chapters/01-pair-start-stop') }],
});
