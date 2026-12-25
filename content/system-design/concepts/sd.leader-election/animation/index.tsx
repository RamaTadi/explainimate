import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.leader-election',
  title: "Leader election",
  assumes: "A cluster of replicated servers",
  chapters: [{ slug: 'win-a-majority', title: "Win a majority", load: () => import('./chapters/01-win-a-majority') }],
});
