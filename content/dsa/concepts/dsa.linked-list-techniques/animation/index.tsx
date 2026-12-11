import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linked-list-techniques',
  title: 'Remove nth from end, palindrome list (two-pass vs gap pointer)',
  assumes: 'Python 3; fast/slow pointers and reversing a linked list',
  chapters: [{ slug: 'pointers-with-a-gap', title: 'Pointers with a gap', load: () => import('./chapters/01-pointers-with-a-gap') }],
});
