import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.top-depts-share-over-100k',
  title: "Find the top 3 departments by share of employees earning over 100K",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the top 3 departments by share of employees earning over 100K", load: () => import('./chapters/01-walkthrough') }],
});
