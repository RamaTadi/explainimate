import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.distributed-rate-limiting',
  title: 'Rate limiting across many servers',
  assumes: 'Several stateless servers behind a load balancer, a shared in-memory store, basic Python',
  chapters: [{ slug: 'one-shared-count', title: 'One shared count', load: () => import('./chapters/01-one-shared-count') }],
});
