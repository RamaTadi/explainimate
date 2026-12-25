import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.schema-on-read-vs-write',
  title: 'Schema-on-read vs schema-on-write',
  assumes: 'general data engineering; SQL and Python examples',
  chapters: [{ slug: 'when-the-schema-is-checked', title: 'When the schema is checked', load: () => import('./chapters/01-when-the-schema-is-checked') }],
});
