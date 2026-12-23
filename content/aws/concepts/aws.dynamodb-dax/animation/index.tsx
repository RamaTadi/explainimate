import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-dax',
  title: 'DAX (DynamoDB cache)',
  assumes: 'DynamoDB basics and ElastiCache',
  chapters: [{ slug: 'microsecond-reads', title: 'Microsecond reads in front of the table', load: () => import('./chapters/01-microsecond-reads') }],
});
