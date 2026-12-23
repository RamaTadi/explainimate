import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.placement-groups',
  title: 'Placement groups',
  assumes: 'what an EC2 instance and an Availability Zone are',
  chapters: [{ slug: 'close-or-apart', title: 'Close together or far apart', load: () => import('./chapters/01-close-or-apart') }],
});
