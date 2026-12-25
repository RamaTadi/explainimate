import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.self-join-manager',
  title: "List each employee with their manager's name",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'same-table-twice', title: "List each employee with their manager's name", load: () => import('./chapters/01-same-table-twice') }],
});
