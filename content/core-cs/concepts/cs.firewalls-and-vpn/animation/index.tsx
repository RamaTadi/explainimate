import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.firewalls-and-vpn',
  title: 'Firewalls and VPNs',
  assumes: 'IP addresses, ports and TCP',
  chapters: [{ slug: 'rules-and-tunnels', title: 'Rules at the gate, a tunnel through', load: () => import('./chapters/01-rules-and-tunnels') }],
});
