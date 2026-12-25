import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.pub-sub',
  title: 'Publish/subscribe',
  assumes: 'any messaging system',
  chapters: [{ slug: 'fan-out', title: 'One message, many subscribers', load: () => import('./chapters/01-fan-out') }],
});
