import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.ip-address',
  title: 'IP and MAC addresses; IPv4 vs IPv6',
  assumes: 'IPv4 and IPv6 on today\'s internet',
  chapters: [{ slug: 'an-address-for-every-device', title: 'An address for every device', load: () => import('./chapters/01-an-address-for-every-device') }],
});
