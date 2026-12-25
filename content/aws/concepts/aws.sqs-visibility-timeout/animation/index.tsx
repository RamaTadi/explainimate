import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sqs-visibility-timeout',
  title: 'Visibility timeout and long polling',
  assumes: 'An SQS queue with consumers that receive and delete messages',
  chapters: [{ slug: 'hidden-not-gone', title: 'Hidden, not gone', load: () => import('./chapters/01-hidden-not-gone') }],
});
