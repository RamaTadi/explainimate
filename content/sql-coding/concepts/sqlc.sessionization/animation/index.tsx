import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.sessionization',
  title: "Split user events into sessions",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'cut-at-long-gaps', title: "Split user events into sessions", load: () => import('./chapters/01-cut-at-long-gaps') }],
});
