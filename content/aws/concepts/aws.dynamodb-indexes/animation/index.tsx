import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-indexes',
  title: 'LSI and GSI',
  assumes: 'DynamoDB keys, Query and Scan',
  chapters: [{ slug: 'same-items-new-key', title: 'The same items, a new key', load: () => import('./chapters/01-same-items-new-key') }],
});
