import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-keys',
  title: 'Partition key and sort key',
  assumes: 'DynamoDB tables and items',
  chapters: [{ slug: 'hash-then-sort', title: 'Hash to a partition, sort inside it', load: () => import('./chapters/01-hash-then-sort') }],
});
