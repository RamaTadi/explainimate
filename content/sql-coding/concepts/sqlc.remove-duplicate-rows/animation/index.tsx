import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.remove-duplicate-rows',
  title: "Delete duplicate rows without a second table",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'keep-lowest-id', title: "Delete duplicate rows without a second table", load: () => import('./chapters/01-keep-lowest-id') }],
});
