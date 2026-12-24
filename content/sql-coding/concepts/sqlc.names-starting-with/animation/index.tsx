import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.names-starting-with',
  title: "Find names that start with 'A' or have 'a' as the second letter",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find names that start with 'A' or have 'a' as the second letter", load: () => import('./chapters/01-walkthrough') }],
});
