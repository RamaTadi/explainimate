import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tcp-reliability',
  title: 'Sequence numbers, ACKs, retransmission',
  assumes: 'TCP connections',
  chapters: [{ slug: 'lost-segment', title: 'A lost segment, recovered', load: () => import('./chapters/01-lost-segment') }],
});
