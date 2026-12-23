import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.fargate',
  title: 'Fargate (serverless containers)',
  assumes: 'ECS task definitions, tasks and services',
  chapters: [{ slug: 'no-instance-to-manage', title: 'A task with no server to manage', load: () => import('./chapters/01-no-instance-to-manage') }],
});
