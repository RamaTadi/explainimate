import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.network-layers',
  title: 'Layered model: OSI vs TCP/IP (and LAN vs WAN)',
  assumes: 'The internet protocol suite (TCP/IP)',
  chapters: [{ slug: 'down-and-up-the-stack', title: 'Down and up the stack', load: () => import('./chapters/01-down-and-up-the-stack') }],
});
