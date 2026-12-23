import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ci-cd-services',
  title: 'CodeBuild / CodePipeline / CodeDeploy flow',
  assumes: 'basic AWS (EC2) and Git',
  chapters: [{ slug: 'commit-to-production', title: 'From commit to production', load: () => import('./chapters/01-commit-to-production') }],
});
