import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.sql-injection',
  title: 'SQL injection and parameterized queries',
  assumes: 'standard SQL (PostgreSQL); app code in Python',
  chapters: [{ slug: 'text-that-becomes-code', title: 'User text that becomes SQL', load: () => import('./chapters/01-text-that-becomes-code') }],
});
