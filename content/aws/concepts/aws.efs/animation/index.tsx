import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.efs',
  title: 'EFS shared file system',
  assumes: 'Block, file and object storage; EC2 instances live in Availability Zones',
  chapters: [{ slug: 'one-folder-many-servers', title: 'One folder, many servers', load: () => import('./chapters/01-one-folder-many-servers') }],
});
