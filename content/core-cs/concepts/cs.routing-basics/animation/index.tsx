import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.routing-basics',
  title: 'How a router forwards packets',
  assumes: 'IPv4 addresses and CIDR prefixes',
  chapters: [{ slug: 'longest-prefix-match', title: 'Longest prefix match', load: () => import('./chapters/01-longest-prefix-match') }],
});
