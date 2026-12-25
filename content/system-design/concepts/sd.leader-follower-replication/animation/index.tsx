import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.leader-follower-replication',
  title: 'Leader-follower replication',
  assumes: 'Basic system design',
  chapters: [{ slug: 'one-writer-many-readers', title: 'One writer, many readers', load: () => import('./chapters/01-one-writer-many-readers') }],
});
