import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.well-architected',
  title: 'Well-Architected pillars and design for failure',
  assumes: 'Availability Zones, load balancers, Auto Scaling and RDS Multi-AZ',
  chapters: [{ slug: 'six-pillars', title: 'Six pillars and one weak spot', load: () => import('./chapters/01-six-pillars') }],
});
