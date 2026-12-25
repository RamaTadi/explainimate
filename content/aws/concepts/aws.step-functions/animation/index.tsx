import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.step-functions',
  title: 'Step Functions',
  assumes: 'AWS Lambda and how functions are invoked',
  chapters: [{ slug: 'a-workflow-that-remembers', title: 'A workflow that remembers', load: () => import('./chapters/01-a-workflow-that-remembers') }],
});
