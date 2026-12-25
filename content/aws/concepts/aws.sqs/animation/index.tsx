import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sqs',
  title: 'SQS queues',
  assumes: 'Python with boto3, the AWS SDK for Python',
  chapters: [{ slug: 'send-receive-delete', title: 'Send, receive, delete', load: () => import('./chapters/01-send-receive-delete') }],
});
