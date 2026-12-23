import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.digital-signatures-and-certificates',
  title: 'Digital signatures and certificates',
  assumes: 'Public and private key pairs; a hash is a one-way fingerprint of data',
  chapters: [{ slug: 'sign-verify-vouch', title: 'Sign, verify, vouch', load: () => import('./chapters/01-sign-verify-vouch') }],
});
