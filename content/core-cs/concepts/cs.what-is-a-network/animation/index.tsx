import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.what-is-a-network',
  title: 'What a network is: LAN, WAN, topologies',
  assumes: 'Computer networking basics',
  chapters: [{ slug: 'cut-one-link', title: 'Cut one link', load: () => import('./chapters/01-cut-one-link') }],
});
