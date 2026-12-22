import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.model-routing-fallback',
  title: 'Routing, retries and fallbacks',
  assumes: 'a typical LLM app architecture; Python 3 for the code',
  chapters: [{ slug: 'route-and-fall-back', title: 'Pick a model, keep a backup', load: () => import('./chapters/01-route-and-fall-back') }],
});
