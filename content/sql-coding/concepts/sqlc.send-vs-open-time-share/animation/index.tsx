import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.send-vs-open-time-share',
  title: "Share of time spent sending and opening photo messages, per age group",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'share-of-time', title: "Share of time spent sending and opening photo messages, per age group", load: () => import('./chapters/01-share-of-time') }],
});
