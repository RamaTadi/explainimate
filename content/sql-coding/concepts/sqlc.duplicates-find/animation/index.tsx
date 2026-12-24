import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.duplicates-find',
  title: "Find duplicate emails and how often they appear",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'group-count-keep', title: "Find duplicate emails and how often they appear", load: () => import('./chapters/01-group-count-keep') }],
});
