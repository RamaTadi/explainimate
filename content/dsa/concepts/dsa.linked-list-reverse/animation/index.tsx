import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linked-list-reverse',
  title: 'Reversing a linked list',
  assumes: 'Python 3; a singly linked list of nodes with value and next',
  chapters: [{ slug: 'flip-every-arrow', title: 'Flip every arrow', load: () => import('./chapters/01-flip-every-arrow') }],
});
