import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.web-storage-and-tokens',
  title: 'Browser storage: cookies, localStorage, sessionStorage',
  assumes: 'Cookies carry a session id back to the server on every request',
  chapters: [{ slug: 'three-boxes', title: 'Three boxes in the browser', load: () => import('./chapters/01-three-boxes') }],
});
