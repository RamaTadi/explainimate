import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.natural-vs-surrogate-key',
  title: 'Natural vs surrogate keys',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'when-the-email-changes', title: 'When the email changes', load: () => import('./chapters/01-when-the-email-changes') }],
});
