import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.load-factor-and-rehash',
  title: 'Load factor and rehashing',
  assumes: 'hash maps with chaining; amortized cost',
  chapters: [{ slug: 'grow-and-rehash', title: 'Grow and rehash', load: () => import('./chapters/01-grow-and-rehash') }],
});
