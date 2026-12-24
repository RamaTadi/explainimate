import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.scd2-customer-dimension',
  title: "Update a customer table but keep its history (SCD Type 2, pandas)",
  assumes: 'Python 3 with pandas',
  chapters: [{ slug: 'close-then-add', title: "Update a customer table but keep its history (SCD Type 2, pandas)", load: () => import('./chapters/01-close-then-add') }],
});
