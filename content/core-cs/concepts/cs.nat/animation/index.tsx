import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.nat',
  title: 'NAT and private networks',
  assumes: 'IPv4 addresses and ports',
  chapters: [{ slug: 'nat-table', title: 'One public IP, a table of ports', load: () => import('./chapters/01-nat-table') }],
});
