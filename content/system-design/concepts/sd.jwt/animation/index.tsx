import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.jwt',
  title: 'JSON Web Tokens',
  assumes: 'Logins, cookies and server-side sessions',
  chapters: [{ slug: 'signed-not-stored', title: 'Signed, not stored', load: () => import('./chapters/01-signed-not-stored') }],
});
