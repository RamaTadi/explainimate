import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.realtime-updates',
  title: 'Real-time updates at scale',
  assumes: 'Web and mobile clients, a chat-style app',
  chapters: [{ slug: 'push-through-the-fleet', title: 'Push through the fleet', load: () => import('./chapters/01-push-through-the-fleet') }],
});
