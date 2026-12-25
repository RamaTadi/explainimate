import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.common-web-attacks',
  title: 'Common attacks: DDoS, injection, XSS, CSRF',
  assumes: 'Web apps with a database, browsers and cookies; Python for the code',
  chapters: [{ slug: 'four-attacks', title: 'Four attacks, four defences', load: () => import('./chapters/01-four-attacks') }],
});
