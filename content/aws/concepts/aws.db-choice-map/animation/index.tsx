import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.db-choice-map',
  title: 'Picking a database service',
  assumes: 'RDS/Aurora, DynamoDB and ElastiCache basics',
  chapters: [{ slug: 'route-the-workload', title: 'Route each workload to its database', load: () => import('./chapters/01-route-the-workload') }],
});
