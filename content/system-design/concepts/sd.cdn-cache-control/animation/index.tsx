import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cdn-cache-control',
  title: 'CDN freshness: Cache-Control and purging',
  assumes: 'A CDN in front of an origin server; HTTP Cache-Control headers',
  chapters: [{ slug: 'ship-a-new-file', title: 'Ship a new file', load: () => import('./chapters/01-ship-a-new-file') }],
});
