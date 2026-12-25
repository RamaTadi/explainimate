import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.perplexity',
  title: 'Perplexity',
  assumes: 'next-token prediction, pretraining loss; logs and exponents at school level',
  chapters: [{ slug: 'how-surprised', title: 'How surprised is the model?', load: () => import('./chapters/01-how-surprised') }],
});
