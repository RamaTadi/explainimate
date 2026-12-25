import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.eviction-policies',
  title: 'Eviction: LRU, LFU, FIFO',
  assumes: 'A cache with room for a fixed number of items',
  chapters: [{ slug: 'who-gets-evicted', title: 'Who gets thrown out?', load: () => import('./chapters/01-who-gets-evicted') }],
});
