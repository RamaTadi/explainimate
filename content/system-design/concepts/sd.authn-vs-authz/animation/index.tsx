import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.authn-vs-authz',
  title: 'Authentication vs authorization',
  assumes: 'A client sending requests to a server',
  chapters: [{ slug: 'two-checks', title: 'Two checks', load: () => import('./chapters/01-two-checks') }],
});
