import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.containers-vs-vms',
  title: 'Containers vs VMs',
  assumes: 'EC2 virtual servers',
  chapters: [{ slug: 'two-stacks', title: 'Two ways to isolate apps', load: () => import('./chapters/01-two-stacks') }],
});
