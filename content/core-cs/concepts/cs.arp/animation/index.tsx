import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.arp',
  title: 'ARP: finding a MAC for an IP',
  assumes: 'IPv4 on an Ethernet or Wi-Fi local network',
  chapters: [{ slug: 'who-has-this-ip', title: 'Who has this IP?', load: () => import('./chapters/01-who-has-this-ip') }],
});
