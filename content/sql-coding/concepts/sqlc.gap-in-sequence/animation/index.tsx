import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.gap-in-sequence',
  title: "Find the missing invoice numbers in a sequence",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'full-list-minus-real', title: "Find the missing invoice numbers in a sequence", load: () => import('./chapters/01-full-list-minus-real') }],
});
