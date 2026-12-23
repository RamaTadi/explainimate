import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.instance-store',
  title: 'Instance store (ephemeral disks)',
  assumes: 'EC2 instances and EBS volumes',
  chapters: [{ slug: 'disk-in-the-host', title: 'A disk that belongs to the host', load: () => import('./chapters/01-disk-in-the-host') }],
});
