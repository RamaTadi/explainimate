import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.reverse-proxy',
  title: 'Reverse proxy vs forward proxy',
  assumes: 'A client sending HTTP requests to a server',
  chapters: [{ slug: 'two-middlemen', title: 'Two middlemen', load: () => import('./chapters/01-two-middlemen') }],
});
