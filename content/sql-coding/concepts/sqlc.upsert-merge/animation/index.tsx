import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.upsert-merge',
  title: "Load a staging table into a target: update or insert",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'update-or-insert', title: "Each staging row updates or inserts", load: () => import('./chapters/01-update-or-insert') }],
});
