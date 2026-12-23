import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.page-replacement',
  title: 'Page replacement: FIFO, LRU, optimal',
  assumes: 'a general-purpose OS with paged virtual memory',
  chapters: [{ slug: 'who-gets-evicted', title: 'Who gets evicted?', load: () => import('./chapters/01-who-gets-evicted') }],
});
