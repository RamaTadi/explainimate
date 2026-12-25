import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rds-multi-az',
  title: 'RDS Multi-AZ',
  assumes: 'RDS and Availability Zones',
  chapters: [{ slug: 'a-standby-in-another-az', title: 'A standby in another AZ', load: () => import('./chapters/01-a-standby-in-another-az') }],
});
