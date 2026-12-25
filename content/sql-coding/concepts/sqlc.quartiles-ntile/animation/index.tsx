import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.quartiles-ntile',
  title: "Split employees into four pay groups and summarise each",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Split employees into four pay groups and summarise each", load: () => import('./chapters/01-walkthrough') }],
});
