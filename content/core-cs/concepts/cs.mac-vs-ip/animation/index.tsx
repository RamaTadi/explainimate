import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.mac-vs-ip',
  title: 'MAC vs IP addresses',
  assumes: 'IPv4 networks with Ethernet or Wi-Fi links',
  chapters: [{ slug: 'hop-by-hop', title: 'Hop by hop', load: () => import('./chapters/01-hop-by-hop') }],
});
