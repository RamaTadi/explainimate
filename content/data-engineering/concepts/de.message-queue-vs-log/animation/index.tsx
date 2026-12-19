import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.message-queue-vs-log',
  title: 'Message queue vs event log',
  assumes: 'any messaging system',
  chapters: [{ slug: 'queue-vs-log', title: 'Queue vs log', load: () => import('./chapters/01-queue-vs-log') }],
});
