import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.swap-gender-update',
  title: "Swap the values M and F with one UPDATE",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'swap-with-case', title: "Swap the values M and F with one UPDATE", load: () => import('./chapters/01-swap-with-case') }],
});
