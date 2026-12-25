import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.three-topping-combinations',
  title: "List every three-topping pizza with its cost",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'only-look-forward', title: "List every three-topping pizza with its cost", load: () => import('./chapters/01-only-look-forward') }],
});
