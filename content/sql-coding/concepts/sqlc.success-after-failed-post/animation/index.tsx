import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.success-after-failed-post',
  title: "Find the success rate of a post that follows a failed post",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the success rate of a post that follows a failed post", load: () => import('./chapters/01-walkthrough') }],
});
