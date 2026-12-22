import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.geospatial-indexing',
  title: 'Geohash and quadtrees',
  assumes: 'a ride-hailing app',
  chapters: [{ slug: 'nearby-search', title: 'Find what is nearby', load: () => import('./chapters/01-nearby-search') }],
});
