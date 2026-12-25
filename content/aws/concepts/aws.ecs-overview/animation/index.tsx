import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ecs-overview',
  title: 'ECS clusters, task definitions, services, and ECR',
  assumes: 'container images and IAM roles',
  chapters: [{ slug: 'image-to-service', title: 'From image to a service that stays alive', load: () => import('./chapters/01-image-to-service') }],
});
