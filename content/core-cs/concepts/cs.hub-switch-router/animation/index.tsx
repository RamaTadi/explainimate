import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.hub-switch-router',
  title: 'Hub vs switch vs router',
  assumes: 'Ethernet and IPv4 networks',
  chapters: [{ slug: 'where-does-the-frame-go', title: 'Where does the frame go?', load: () => import('./chapters/01-where-does-the-frame-go') }],
});
