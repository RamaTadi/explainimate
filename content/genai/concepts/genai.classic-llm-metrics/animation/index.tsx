import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.classic-llm-metrics',
  title: 'Perplexity, BLEU/ROUGE and public benchmarks',
  assumes: 'why LLM evaluation is hard, pretraining; no code needed',
  chapters: [{ slug: 'three-classic-scores', title: 'Three classic scores, three narrow questions', load: () => import('./chapters/01-three-classic-scores') }],
});
