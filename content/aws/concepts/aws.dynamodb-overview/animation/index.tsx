import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-overview',
  title: 'DynamoDB tables, items, attributes (vs RDS)',
  assumes: 'a relational database on RDS and the SQL vs NoSQL idea',
  chapters: [{ slug: 'items-by-key', title: 'Items looked up by key', load: () => import('./chapters/01-items-by-key') }],
});
