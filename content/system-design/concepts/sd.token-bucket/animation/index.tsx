import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.token-bucket',
  title: 'Token bucket and leaky bucket',
  assumes: 'A web API with a rate limit, and basic Python',
  chapters: [{ slug: 'spend-a-token', title: 'Spend a token', load: () => import('./chapters/01-spend-a-token') }],
});
