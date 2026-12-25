import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.insert-delete-getrandom',
  title: 'Insert/delete/getRandom in O(1)',
  assumes: 'Python 3; hash maps and dynamic arrays',
  chapters: [{ slug: 'swap-with-last', title: 'Swap with the last', load: () => import('./chapters/01-swap-with-last') }],
});
