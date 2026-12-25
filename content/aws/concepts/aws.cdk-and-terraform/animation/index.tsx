import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cdk-and-terraform',
  title: 'CDK, Terraform and drift',
  assumes: 'basic AWS and CloudFormation',
  chapters: [{ slug: 'code-template-drift', title: 'Code, templates and drift', load: () => import('./chapters/01-code-template-drift') }],
});
