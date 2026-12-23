import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.cloudformation',
  title: 'Infrastructure as Code with CloudFormation',
  assumes: 'basic AWS (EC2)',
  chapters: [{ slug: 'template-to-stack', title: 'From template to stack', load: () => import('./chapters/01-template-to-stack') }],
});
