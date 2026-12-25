import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-query-scan',
  title: 'Query vs Scan',
  assumes: 'DynamoDB partition keys and sort keys',
  chapters: [{ slug: 'jump-or-walk', title: 'Jump to a key, or walk the table', load: () => import('./chapters/01-jump-or-walk') }],
});
