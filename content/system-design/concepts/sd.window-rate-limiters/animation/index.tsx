import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.window-rate-limiters',
  title: 'Fixed and sliding window limiters',
  assumes: 'A web API with a per-client rate limit, and basic Python',
  chapters: [{ slug: 'the-edge-burst', title: 'The edge burst', load: () => import('./chapters/01-the-edge-burst') }],
});
