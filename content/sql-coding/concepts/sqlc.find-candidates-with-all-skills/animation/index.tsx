import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.find-candidates-with-all-skills',
  title: "Find candidates who have all the required skills",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'match-all-skills', title: "Keep, group, count to three", load: () => import('./chapters/01-match-all-skills') }],
});
