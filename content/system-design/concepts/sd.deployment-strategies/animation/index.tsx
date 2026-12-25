import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.deployment-strategies',
  title: 'Rolling, blue-green and canary deployments',
  assumes: 'Several servers behind a load balancer',
  chapters: [{ slug: 'three-ways-to-release', title: 'Three ways to release', load: () => import('./chapters/01-three-ways-to-release') }],
});
