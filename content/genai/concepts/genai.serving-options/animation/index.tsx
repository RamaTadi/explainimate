import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.serving-options',
  title: 'Hosted API vs self-hosting',
  assumes: 'what a foundation model is; open-weight vs API-only models',
  chapters: [{ slug: 'api-or-own-gpu', title: 'Two ways to run a model', load: () => import('./chapters/01-api-or-own-gpu') }],
});
