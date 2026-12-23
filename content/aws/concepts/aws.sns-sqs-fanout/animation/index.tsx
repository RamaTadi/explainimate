import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sns-sqs-fanout',
  title: 'SNS + SQS fan-out pattern',
  assumes: 'An SNS topic and SQS queues',
  chapters: [{ slug: 'a-queue-per-consumer', title: 'A queue per consumer', load: () => import('./chapters/01-a-queue-per-consumer') }],
});
