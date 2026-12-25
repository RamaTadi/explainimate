import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.distributed-tracing',
  title: 'Distributed tracing',
  assumes: 'Several services calling each other over HTTP; logs, metrics and traces',
  chapters: [{ slug: 'follow-the-trace-id', title: 'Follow the trace id', load: () => import('./chapters/01-follow-the-trace-id') }],
});
