import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.queue-via-stacks',
  title: 'Queue from two stacks, and stack from queues',
  assumes: 'Python 3; stacks, queues and amortized cost',
  chapters: [{ slug: 'pour-to-reverse', title: 'Pour to reverse', load: () => import('./chapters/01-pour-to-reverse') }],
});
