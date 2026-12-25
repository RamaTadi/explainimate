import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.network-attacks',
  title: 'Common network attacks: DDoS, MITM, spoofing, ARP poisoning',
  assumes: 'TCP/IP networks',
  chapters: [{ slug: 'flood-and-middle', title: 'Flood the server, sit in the middle', load: () => import('./chapters/01-flood-and-middle') }],
});
