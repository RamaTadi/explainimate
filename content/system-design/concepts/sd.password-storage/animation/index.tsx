import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.password-storage',
  title: 'Password hashing and salting',
  assumes: 'Python 3 and what a hash function is',
  chapters: [{ slug: 'salt-and-slow-hash', title: 'Salt and a slow hash', load: () => import('./chapters/01-salt-and-slow-hash') }],
});
