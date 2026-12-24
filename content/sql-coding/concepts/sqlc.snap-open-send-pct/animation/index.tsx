import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.snap-open-send-pct',
  title: "Share of time spent sending and opening snaps, per age group",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'share-of-time', title: "Share of time spent sending and opening snaps, per age group", load: () => import('./chapters/01-share-of-time') }],
});
