import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.json-extract-product-name',
  title: "Extract a product name from a JSON column",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Extract a product name from a JSON column", load: () => import('./chapters/01-walkthrough') }],
});
