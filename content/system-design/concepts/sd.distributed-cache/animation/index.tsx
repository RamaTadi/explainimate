import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.distributed-cache',
  title: 'Local vs distributed cache',
  assumes: 'Several app servers behind a load balancer, one database',
  chapters: [{ slug: 'one-copy-or-many', title: 'One copy or many', load: () => import('./chapters/01-one-copy-or-many') }],
});
