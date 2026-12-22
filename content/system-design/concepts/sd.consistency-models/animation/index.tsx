import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.consistency-models',
  title: 'The consistency models ladder',
  assumes: 'A replicated database with several readers',
  chapters: [{ slug: 'climb-the-guarantees', title: 'Climb the guarantees', load: () => import('./chapters/01-climb-the-guarantees') }],
});
