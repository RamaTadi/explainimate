import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.replication-basics',
  title: 'Why replicate data',
  assumes: 'Basic system design',
  chapters: [{ slug: 'copies-keep-data-alive', title: 'Copies keep data alive', load: () => import('./chapters/01-copies-keep-data-alive') }],
});
