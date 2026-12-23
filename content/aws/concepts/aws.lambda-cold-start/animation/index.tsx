import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-cold-start',
  title: 'Cold starts and execution environment reuse',
  assumes: 'AWS Lambda basics; examples in Python with boto3',
  chapters: [{ slug: 'first-call-pays-for-setup', title: 'The first call pays for setup', load: () => import('./chapters/01-first-call-pays-for-setup') }],
});
