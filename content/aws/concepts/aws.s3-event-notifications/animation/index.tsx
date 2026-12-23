import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-event-notifications',
  title: 'S3 event notifications',
  assumes: 'An S3 bucket and a Lambda function',
  chapters: [{ slug: 'upload-fires-an-event', title: 'Upload fires an event', load: () => import('./chapters/01-upload-fires-an-event') }],
});
