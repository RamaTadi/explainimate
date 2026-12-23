import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ebs-volume-types',
  title: 'EBS volume types (gp3, io2, HDD)',
  assumes: 'EBS volumes',
  chapters: [{ slug: 'two-dials', title: 'Two dials pick the volume', load: () => import('./chapters/01-two-dials') }],
});
