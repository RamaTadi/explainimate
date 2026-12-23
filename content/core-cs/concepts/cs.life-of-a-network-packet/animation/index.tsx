import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.life-of-a-network-packet',
  title: 'Life of a packet: ARP, switch, router, NAT',
  assumes: 'IPv4 on a home Ethernet or Wi-Fi network',
  chapters: [{ slug: 'hop-by-hop', title: 'Hop by hop', load: () => import('./chapters/01-hop-by-hop') }],
});
