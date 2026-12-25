import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.temperature',
  title: 'Temperature (and why outputs vary run to run)',
  assumes: 'greedy decoding vs sampling, logits and softmax; Python 3 for the code',
  chapters: [{ slug: 'sharpen-or-flatten', title: 'Sharpen or flatten the bars', load: () => import('./chapters/01-sharpen-or-flatten') }],
});
