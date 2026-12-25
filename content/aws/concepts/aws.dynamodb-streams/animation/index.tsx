import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.dynamodb-streams',
  title: 'DynamoDB Streams',
  assumes: 'DynamoDB tables and Lambda event sources',
  chapters: [{ slug: 'every-change-becomes-an-event', title: 'Every change becomes an event', load: () => import('./chapters/01-every-change-becomes-an-event') }],
});
