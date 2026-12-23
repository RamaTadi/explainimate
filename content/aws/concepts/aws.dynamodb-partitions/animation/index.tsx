import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-partitions',
  title: 'How DynamoDB partitions data: hot keys and key design',
  assumes: 'DynamoDB keys, indexes and capacity modes',
  chapters: [{ slug: 'one-hot-key', title: 'One hot key', load: () => import('./chapters/01-one-hot-key') }],
});
