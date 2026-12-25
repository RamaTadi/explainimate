import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudwatch-logs',
  title: 'CloudWatch Logs',
  assumes: 'CloudWatch metrics and alarms; Lambda and EC2 at a basic level',
  chapters: [{ slug: 'lines-in-one-place', title: 'Every line in one place', load: () => import('./chapters/01-lines-in-one-place') }],
});
