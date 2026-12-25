import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.eks-vs-ecs',
  title: 'EKS vs ECS',
  assumes: 'basic AWS and containers',
  chapters: [{ slug: 'same-app-two-orchestrators', title: 'The same app, two orchestrators', load: () => import('./chapters/01-same-app-two-orchestrators') }],
});
