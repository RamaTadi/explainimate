import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.quorum-intuition',
  title: "Quorums and majority",
  assumes: "A cluster of replicated servers",
  chapters: [{ slug: 'majorities-overlap', title: "Majorities overlap", load: () => import('./chapters/01-majorities-overlap') }],
});
