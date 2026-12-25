import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.ping-and-traceroute',
  title: 'ping, traceroute and basic diagnostics',
  assumes: 'IP routing basics; command-line ping and traceroute',
  chapters: [{ slug: 'rising-ttl', title: 'Rising TTL reveals the path', load: () => import('./chapters/01-rising-ttl') }],
});
