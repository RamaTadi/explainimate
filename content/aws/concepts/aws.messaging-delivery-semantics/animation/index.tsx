import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.messaging-delivery-semantics',
  title: "Delivery semantics: at-least-once, ordering, idempotent consumers",
  assumes: "SQS visibility timeout, Kinesis shards and Lambda retries; Python with boto3",
  chapters: [{ slug: 'twice-is-normal', title: "Twice is normal", load: () => import('./chapters/01-twice-is-normal') }],
});
