import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.users-grouped-by-tweet-count',
  title: "Count users by how many tweets they posted in 2022",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Count users by how many tweets they posted in 2022", load: () => import('./chapters/01-walkthrough') }],
});
