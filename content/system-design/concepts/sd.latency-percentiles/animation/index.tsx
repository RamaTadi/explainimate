import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.latency-percentiles',
  title: 'Percentiles: p50, p95, p99',
  assumes: 'Web services in general',
  chapters: [{ slug: 'the-slow-tail', title: 'The slow tail', load: () => import('./chapters/01-the-slow-tail') }],
});
