import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.graph-databases',
  title: 'Graph databases',
  assumes: 'Basic system design',
  chapters: [{ slug: 'hop-along-edges', title: 'Hop along edges', load: () => import('./chapters/01-hop-along-edges') }],
});
