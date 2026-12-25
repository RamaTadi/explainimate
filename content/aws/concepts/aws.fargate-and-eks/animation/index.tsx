import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.fargate-and-eks',
  title: 'Fargate vs EC2 launch type, ECS vs EKS',
  assumes: 'ECS task definitions, tasks and services',
  chapters: [{ slug: 'two-choices', title: 'Two independent choices', load: () => import('./chapters/01-two-choices') }],
});
