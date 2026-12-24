import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.coalesce-nulls',
  title: "Replace missing values with defaults",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'fill-the-gaps', title: "Replace missing values with defaults", load: () => import('./chapters/01-fill-the-gaps') }],
});
