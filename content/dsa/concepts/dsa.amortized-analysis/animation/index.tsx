import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.amortized-analysis',
  title: 'Amortized cost (why dynamic array append is O(1))',
  assumes: 'how a dynamic array grows by doubling; Big-O',
  chapters: [{ slug: 'spikes-average-out', title: 'Spikes average out', load: () => import('./chapters/01-spikes-average-out') }],
});
