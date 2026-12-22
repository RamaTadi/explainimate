import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.top-k-heavy-hitters',
  title: 'Top-k and heavy hitters',
  assumes: 'a stream of events, such as hashtag uses',
  chapters: [{ slug: 'sketch-and-heap', title: 'Sketch plus heap', load: () => import('./chapters/01-sketch-and-heap') }],
});
