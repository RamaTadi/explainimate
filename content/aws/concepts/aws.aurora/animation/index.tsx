import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.aurora',
  title: 'Aurora architecture',
  assumes: 'RDS Multi-AZ and read replicas',
  chapters: [{ slug: 'one-shared-volume', title: 'One shared volume', load: () => import('./chapters/01-one-shared-volume') }],
});
