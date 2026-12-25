import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dhcp',
  title: 'DHCP',
  assumes: 'IPv4 addresses on a home or office network',
  chapters: [{ slug: 'dora', title: 'Discover, Offer, Request, Acknowledge', load: () => import('./chapters/01-dora') }],
});
