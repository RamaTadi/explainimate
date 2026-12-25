import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tcp-three-way-handshake',
  title: 'TCP handshake and connection teardown',
  assumes: 'TCP over IP',
  chapters: [{ slug: 'open-and-close', title: 'Open with three, close with four', load: () => import('./chapters/01-open-and-close') }],
});
