import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.overlap-metrics',
  title: 'BLEU, ROUGE and why they fall short',
  assumes: 'why LLM evaluation is hard; fractions',
  chapters: [{ slug: 'counting-shared-words', title: 'Counting shared words', load: () => import('./chapters/01-counting-shared-words') }],
});
