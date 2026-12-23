import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sqs-dlq',
  title: 'Dead-letter queues',
  assumes: 'An SQS queue whose consumers receive and delete messages',
  chapters: [{ slug: 'set-it-aside', title: 'Set it aside', load: () => import('./chapters/01-set-it-aside') }],
});
