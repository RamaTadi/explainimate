import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.quantization',
  title: 'Quantization',
  assumes: 'LLM weights stored as 16-bit numbers; Python 3 for the code',
  chapters: [{ slug: 'snap-to-a-grid', title: 'Snap the weights to a coarser grid', load: () => import('./chapters/01-snap-to-a-grid') }],
});
