import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.pattern-recognition',
  title: "Picking a pattern from the problem's shape",
  assumes: 'two pointers, sliding window and binary search',
  chapters: [{ slug: 'read-the-shape', title: 'Read the shape', load: () => import('./chapters/01-read-the-shape') }],
});
