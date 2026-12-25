import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.block-file-object',
  title: 'Block vs file vs object storage',
  assumes: 'what files, disks and servers are',
  chapters: [{ slug: 'one-file-three-ways', title: 'One file, stored three ways', load: () => import('./chapters/01-one-file-three-ways') }],
});
