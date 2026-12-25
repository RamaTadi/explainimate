import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.probabilistic-structures',
  title: 'HyperLogLog and count-min sketch',
  assumes: 'Any language; hash values are illustrative',
  chapters: [{ slug: 'count-with-little-memory', title: 'Count with little memory', load: () => import('./chapters/01-count-with-little-memory') }],
});
