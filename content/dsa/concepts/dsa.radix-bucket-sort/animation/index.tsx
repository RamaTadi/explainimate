import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.radix-bucket-sort',
  title: 'Radix and bucket sort',
  assumes: 'counting sort; whole numbers and their digits',
  chapters: [{ slug: 'digit-by-digit', title: 'Digit by digit into buckets', load: () => import('./chapters/01-digit-by-digit') }],
});
