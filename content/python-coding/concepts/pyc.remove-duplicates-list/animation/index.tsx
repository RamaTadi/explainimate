import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.remove-duplicates-list',
  title: "Remove duplicates from a list and keep the order",
  assumes: 'Python 3',
  chapters: [{ slug: 'keep-the-first-copy', title: "Remove duplicates from a list and keep the order", load: () => import('./chapters/01-keep-the-first-copy') }],
});
