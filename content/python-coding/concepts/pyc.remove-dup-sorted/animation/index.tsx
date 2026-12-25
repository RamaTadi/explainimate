import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.remove-dup-sorted',
  title: "Remove duplicates from a sorted list in place",
  assumes: 'Python 3',
  chapters: [{ slug: 'reader-and-writer', title: "Remove duplicates from a sorted list in place", load: () => import('./chapters/01-reader-and-writer') }],
});
