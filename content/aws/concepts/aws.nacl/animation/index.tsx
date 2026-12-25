import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.nacl',
  title: 'Network ACLs',
  assumes: 'subnets and security groups',
  chapters: [{ slug: 'checked-both-ways', title: 'Checked both ways, in order', load: () => import('./chapters/01-checked-both-ways') }],
});
