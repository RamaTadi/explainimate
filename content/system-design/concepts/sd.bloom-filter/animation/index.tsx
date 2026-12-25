import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.bloom-filter',
  title: 'Bloom filters (and cache penetration)',
  assumes: 'Any language; hash values are illustrative',
  chapters: [{ slug: 'definitely-not-or-maybe', title: 'Definitely not, or maybe', load: () => import('./chapters/01-definitely-not-or-maybe') }],
});
