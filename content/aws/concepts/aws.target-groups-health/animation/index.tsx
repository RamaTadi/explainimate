import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.target-groups-health',
  title: 'Target groups and health checks',
  assumes: 'what a load balancer does on AWS',
  chapters: [{ slug: 'out-of-rotation-and-back', title: 'Out of rotation and back', load: () => import('./chapters/01-out-of-rotation-and-back') }],
});
