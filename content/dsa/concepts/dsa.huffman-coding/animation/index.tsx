import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.huffman-coding',
  title: 'Huffman coding',
  assumes: 'Python 3; greedy algorithms and heaps',
  chapters: [{ slug: 'merge-two-smallest', title: 'Merge the two smallest', load: () => import('./chapters/01-merge-two-smallest') }],
});
