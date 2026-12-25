import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.string-split-rows',
  title: "Split comma-separated tags into one row per tag",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'cut-and-unnest', title: "Split comma-separated tags into one row per tag", load: () => import('./chapters/01-cut-and-unnest') }],
});
