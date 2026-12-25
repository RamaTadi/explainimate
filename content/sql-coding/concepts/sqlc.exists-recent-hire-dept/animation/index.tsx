import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.exists-recent-hire-dept',
  title: "Departments that hired someone in 2025 or later",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'exists-check', title: "Departments that hired someone in 2025 or later", load: () => import('./chapters/01-exists-check') }],
});
