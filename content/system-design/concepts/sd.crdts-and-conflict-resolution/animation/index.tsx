import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.crdts-and-conflict-resolution',
  title: 'Conflict resolution and CRDTs',
  assumes: 'replicas that accept writes independently (multi-leader or leaderless)',
  chapters: [{ slug: 'merge-without-conflict', title: 'Merge without conflict', load: () => import('./chapters/01-merge-without-conflict') }],
});
