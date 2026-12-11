import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.stack-vs-queue-usage',
  title: 'Where stacks and queues appear (undo, BFS, call stack)',
  assumes: 'Python 3; what a stack and a queue are',
  chapters: [{ slug: 'newest-or-oldest', title: 'Newest or oldest?', load: () => import('./chapters/01-newest-or-oldest') }],
});
