import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.zero-downtime-migrations',
  title: 'Zero-downtime schema migrations',
  assumes: 'web applications',
  chapters: [{ slug: 'expand-migrate-contract', title: 'Expand, migrate, contract', load: () => import('./chapters/01-expand-migrate-contract') }],
});
