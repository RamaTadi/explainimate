import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.pub-sub',
  title: "Publish/subscribe",
  assumes: "Services exchanging events through a broker",
  chapters: [{ slug: 'one-event-every-subscriber', title: "One event, every subscriber", load: () => import('./chapters/01-one-event-every-subscriber') }],
});
