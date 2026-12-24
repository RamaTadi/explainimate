import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.friend-request-acceptance-rate',
  title: "Share of friend requests that were accepted",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Share of friend requests that were accepted", load: () => import('./chapters/01-walkthrough') }],
});
