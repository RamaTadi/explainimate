import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-overview',
  title: 'Serverless and Lambda functions',
  assumes: 'EC2 instances and IAM roles',
  chapters: [{ slug: 'run-only-when-called', title: 'Run only when called', load: () => import('./chapters/01-run-only-when-called') }],
});
