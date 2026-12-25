import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.availability-zone',
  title: 'Availability Zones (and edge locations)',
  assumes: 'An AWS Region is a geographic area with its own data centres',
  chapters: [{ slug: 'one-zone-goes-dark', title: 'One zone goes dark', load: () => import('./chapters/01-one-zone-goes-dark') }],
});
