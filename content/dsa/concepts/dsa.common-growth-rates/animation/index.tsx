import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.common-growth-rates',
  title: 'O(1), O(log n), O(n), O(n log n), O(n^2) side by side',
  assumes: 'what Big-O means (counting steps as n grows)',
  chapters: [{ slug: 'five-growth-rates', title: 'Five growth rates race', load: () => import('./chapters/01-five-growth-rates') }],
});
