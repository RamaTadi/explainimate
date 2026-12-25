import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.hashing-vs-encryption',
  title: 'Hashing vs encryption',
  assumes: 'Python 3 (hashlib) and no cryptography background',
  chapters: [{ slug: 'one-way-or-two-way', title: 'One way or two way', load: () => import('./chapters/01-one-way-or-two-way') }],
});
