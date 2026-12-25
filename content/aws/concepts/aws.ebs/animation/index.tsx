import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ebs',
  title: 'EBS volumes, volume types and instance store',
  assumes: 'EC2 instances; block storage; Availability Zones',
  chapters: [{ slug: 'a-disk-on-the-network', title: 'A disk on the network', load: () => import('./chapters/01-a-disk-on-the-network') }],
});
