import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.url-shortening-ids',
  title: 'Short codes and collisions (URL shortener pattern)',
  assumes: 'Python 3 for the base62 example',
  chapters: [{ slug: 'counter-or-hash', title: 'Counter or hash', load: () => import('./chapters/01-counter-or-hash') }],
});
