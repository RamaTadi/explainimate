import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.merge-sku-quantities',
  title: "Merge two stock lists and add up the quantities",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-total-per-sku', title: "Merge two stock lists and add up the quantities", load: () => import('./chapters/01-one-total-per-sku') }],
});
