import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tcp-flow-control',
  title: 'Flow control and the sliding window',
  assumes: 'TCP sequence numbers and ACKs',
  chapters: [{ slug: 'sliding-window', title: 'The window slides', load: () => import('./chapters/01-sliding-window') }],
});
