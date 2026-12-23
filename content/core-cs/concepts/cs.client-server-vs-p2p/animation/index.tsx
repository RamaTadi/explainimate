import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.client-server-vs-p2p',
  title: 'Client-server vs peer-to-peer',
  assumes: 'Computer networking basics',
  chapters: [{ slug: 'one-server-or-many-peers', title: 'One server or many peers', load: () => import('./chapters/01-one-server-or-many-peers') }],
});
