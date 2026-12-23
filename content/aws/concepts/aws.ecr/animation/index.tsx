import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ecr',
  title: 'ECR container registry',
  assumes: 'container images and Docker',
  chapters: [{ slug: 'build-push-pull', title: 'Build, push, pull', load: () => import('./chapters/01-build-push-pull') }],
});
