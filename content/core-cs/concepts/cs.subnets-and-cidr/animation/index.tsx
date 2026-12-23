import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.subnets-and-cidr',
  title: 'Subnet masks and CIDR',
  assumes: 'IPv4 addresses written in binary',
  chapters: [{ slug: 'mask-bit-by-bit', title: 'The mask, bit by bit', load: () => import('./chapters/01-mask-bit-by-bit') }],
});
