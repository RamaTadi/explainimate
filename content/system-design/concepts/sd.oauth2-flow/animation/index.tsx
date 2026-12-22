import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.oauth2-flow',
  title: 'OAuth 2.0 and "Sign in with"',
  assumes: 'Web apps, redirects and tokens such as JWTs',
  chapters: [{ slug: 'code-then-token', title: 'A code, then a token', load: () => import('./chapters/01-code-then-token') }],
});
