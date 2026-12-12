import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bridges-articulation',
  title: 'Bridges and articulation points',
  assumes: 'Python 3; depth-first search on undirected graphs',
  chapters: [{ slug: 'disc-and-low', title: 'Discovery time and low', load: () => import('./chapters/01-disc-and-low') }],
});
