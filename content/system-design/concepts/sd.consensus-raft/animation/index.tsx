import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.consensus-raft',
  title: "Leader election and consensus intuition (Raft)",
  assumes: "A cluster of replicated servers",
  chapters: [{ slug: 'commit-on-majority', title: "Commit on a majority", load: () => import('./chapters/01-commit-on-majority') }],
});
