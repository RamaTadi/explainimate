import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.security-group',
  title: 'Security groups',
  assumes: 'servers in VPC subnets',
  chapters: [{ slug: 'a-stateful-firewall', title: 'A stateful firewall per server', load: () => import('./chapters/01-a-stateful-firewall') }],
});
