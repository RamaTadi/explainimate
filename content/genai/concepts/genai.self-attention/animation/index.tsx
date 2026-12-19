import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.self-attention',
  title: 'Self-attention',
  assumes: 'Attention as a weighted mix; vectors and dot products',
  chapters: [{ slug: 'every-token-looks-at-every-token', title: 'Every token looks at every token', load: () => import('./chapters/01-every-token-looks-at-every-token') }],
});
