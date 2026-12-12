import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.lfu-cache',
  title: 'LFU cache',
  assumes: 'Python 3; how an LRU cache works',
  chapters: [{ slug: 'frequency-buckets', title: 'Frequency buckets', load: () => import('./chapters/01-frequency-buckets') }],
});
