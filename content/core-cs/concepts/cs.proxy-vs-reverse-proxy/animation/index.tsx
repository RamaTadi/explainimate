import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.proxy-vs-reverse-proxy',
  title: 'Forward proxy vs reverse proxy',
  assumes: 'HTTP requests have a method, path and Host header; DNS maps names to IP addresses',
  chapters: [{ slug: 'who-it-works-for', title: 'Who the middle server works for', load: () => import('./chapters/01-who-it-works-for') }],
});
