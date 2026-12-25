import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-capacity',
  title: 'On-demand vs provisioned capacity (RCU/WCU)',
  assumes: 'DynamoDB tables and keys',
  chapters: [{ slug: 'spike-meets-capacity', title: 'A spike meets each mode', load: () => import('./chapters/01-spike-meets-capacity') }],
});
