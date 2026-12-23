import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.udp-use-cases',
  title: 'Why UDP: streaming, DNS, games',
  assumes: 'TCP and UDP basics',
  chapters: [{ slug: 'late-is-useless', title: 'When late data is useless', load: () => import('./chapters/01-late-is-useless') }],
});
