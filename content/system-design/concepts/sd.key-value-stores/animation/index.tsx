import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.key-value-stores',
  title: 'Key-value stores',
  assumes: 'SQL vs NoSQL; a Python dictionary',
  chapters: [{ slug: 'get-by-key', title: 'Get by key, and only by key', load: () => import('./chapters/01-get-by-key') }],
});
