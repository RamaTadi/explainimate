import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.cookies-and-sessions',
  title: 'Cookies and sessions',
  assumes: 'HTTP requests and responses carry headers; HTTP is stateless',
  chapters: [{ slug: 'remember-me', title: 'How a stateless server remembers you', load: () => import('./chapters/01-remember-me') }],
});
