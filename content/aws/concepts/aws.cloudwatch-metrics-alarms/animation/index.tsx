import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudwatch-metrics-alarms',
  title: 'CloudWatch metrics, dashboards and alarms',
  assumes: 'EC2 instances',
  chapters: [{ slug: 'from-line-to-page', title: 'From a line on a graph to a page', load: () => import('./chapters/01-from-line-to-page') }],
});
