import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.positional-encoding',
  title: 'Positional encoding',
  assumes: 'Self-attention',
  chapters: [{ slug: 'order-is-invisible', title: 'Attention cannot see order', load: () => import('./chapters/01-order-is-invisible') }],
});
