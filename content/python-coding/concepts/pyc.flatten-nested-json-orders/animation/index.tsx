import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.flatten-nested-json-orders',
  title: "Flatten nested order JSON into one row per item",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-row-per-item', title: "Flatten nested order JSON into one row per item", load: () => import('./chapters/01-one-row-per-item') }],
});
