import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.event-driven-architecture',
  title: 'Event-driven architecture',
  assumes: 'publish/subscribe messaging',
  chapters: [{ slug: 'announce-dont-call', title: 'Announce, then react', load: () => import('./chapters/01-announce-dont-call') }],
});
