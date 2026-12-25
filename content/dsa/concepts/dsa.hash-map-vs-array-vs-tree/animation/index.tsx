import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.hash-map-vs-array-vs-tree',
  title: 'Hash map vs array vs balanced tree map',
  assumes: 'Python 3; hash maps and binary search trees',
  chapters: [{ slug: 'three-maps-three-queries', title: 'Three maps, three questions', load: () => import('./chapters/01-three-maps-three-queries') }],
});
