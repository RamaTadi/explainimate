import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.encryption-symmetric-vs-asymmetric',
  title: 'Symmetric vs asymmetric encryption',
  assumes: 'Messages cross networks that others can listen to',
  chapters: [{ slug: 'one-key-or-two', title: 'One key or a key pair', load: () => import('./chapters/01-one-key-or-two') }],
});
