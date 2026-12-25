import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.transactional-outbox',
  title: 'Transactional outbox / dual write',
  assumes: 'SQL transactions and a message broker',
  chapters: [{ slug: 'one-commit-then-relay', title: 'One commit, then relay', load: () => import('./chapters/01-one-commit-then-relay') }],
});
