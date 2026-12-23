import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudwatch-metrics',
  title: 'CloudWatch metrics',
  assumes: 'EC2 instances; Python with boto3 for the example',
  chapters: [{ slug: 'points-over-time', title: 'Points over time', load: () => import('./chapters/01-points-over-time') }],
});
