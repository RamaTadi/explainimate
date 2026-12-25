import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.queue-vs-stream-vs-topic',
  title: 'Choosing SQS, SNS, Kinesis or EventBridge',
  assumes: 'SQS, SNS, EventBridge and Kinesis basics',
  chapters: [{ slug: 'three-questions', title: 'Three questions', load: () => import('./chapters/01-three-questions') }],
});
