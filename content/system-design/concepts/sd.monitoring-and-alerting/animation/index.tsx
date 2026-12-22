import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.monitoring-and-alerting',
  title: 'Monitoring and alerting',
  assumes: 'Metrics such as request rate, error rate and latency',
  chapters: [{ slug: 'threshold-and-duration', title: 'A threshold and a duration', load: () => import('./chapters/01-threshold-and-duration') }],
});
