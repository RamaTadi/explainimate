import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-error-handling',
  title: 'Lambda retries, DLQs and idempotency',
  assumes: 'An AWS Lambda function written in Python',
  chapters: [{ slug: 'retry-park-dedupe', title: 'Retry, park, dedupe', load: () => import('./chapters/01-retry-park-dedupe') }],
});
