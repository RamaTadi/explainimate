import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.distributed-locks-and-fencing',
  title: 'Distributed locks and fencing tokens',
  assumes: 'Several servers, a lock service with expiring locks, basic Python',
  chapters: [{ slug: 'the-stale-holder', title: 'The stale holder', load: () => import('./chapters/01-the-stale-holder') }],
});
