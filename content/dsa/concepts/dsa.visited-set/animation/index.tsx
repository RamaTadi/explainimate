import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.visited-set',
  title: 'Visited sets and avoiding infinite loops',
  assumes: 'Python 3; graph BFS with a queue',
  chapters: [{ slug: 'remember-where-you-have-been', title: 'Remember where you have been', load: () => import('./chapters/01-remember-where-you-have-been') }],
});
