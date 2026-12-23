import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ebs-snapshot',
  title: 'EBS snapshots and backups',
  assumes: 'An EBS volume is a network disk attached to an EC2 instance in one AZ',
  chapters: [{ slug: 'only-the-changed-blocks', title: 'Only the changed blocks', load: () => import('./chapters/01-only-the-changed-blocks') }],
});
