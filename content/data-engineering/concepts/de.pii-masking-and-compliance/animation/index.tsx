import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.pii-masking-and-compliance',
  title: 'PII, masking, GDPR-style deletion',
  assumes: 'a SQL data warehouse and a data lake',
  chapters: [{ slug: 'protect-and-delete', title: 'Protect it, then delete it everywhere', load: () => import('./chapters/01-protect-and-delete') }],
});
