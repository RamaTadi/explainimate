import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.windowing',
  title: 'Windows: tumbling, sliding, session',
  assumes: 'event time in stream processing',
  chapters: [{ slug: 'three-ways-to-cut', title: 'Three ways to cut a stream', load: () => import('./chapters/01-three-ways-to-cut') }],
});
