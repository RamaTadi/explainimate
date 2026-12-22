import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.logs-metrics-traces',
  title: 'Logs, metrics and traces (incl. distributed tracing)',
  assumes: 'A request passing through several services',
  chapters: [{ slug: 'one-slow-request', title: 'One slow request, three views', load: () => import('./chapters/01-one-slow-request') }],
});
