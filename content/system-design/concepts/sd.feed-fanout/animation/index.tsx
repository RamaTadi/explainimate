import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.feed-fanout',
  title: 'Fan-out on write vs on read',
  assumes: "a social app's home feed",
  chapters: [{ slug: 'push-or-pull', title: 'Push or pull', load: () => import('./chapters/01-push-or-pull') }],
});
