import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.array-basics',
  title: 'Arrays: contiguous memory and O(1) indexing',
  assumes: 'what Big-O means; Python lists',
  chapters: [{ slug: 'jump-to-slot', title: 'Jump straight to the slot', load: () => import('./chapters/01-jump-to-slot') }],
});
