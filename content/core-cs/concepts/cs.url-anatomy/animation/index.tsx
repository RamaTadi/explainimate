import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.url-anatomy',
  title: 'Anatomy of a URL (and URI vs URL)',
  assumes: 'HTTP requests have a method, a path and headers',
  chapters: [{ slug: 'take-a-url-apart', title: 'Take a URL apart', load: () => import('./chapters/01-take-a-url-apart') }],
});
