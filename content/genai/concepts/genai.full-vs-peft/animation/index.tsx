import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.full-vs-peft',
  title: 'Full fine-tuning vs parameter-efficient (PEFT)',
  assumes: 'fine-tuning an LLM; Python 3 for the arithmetic',
  chapters: [{ slug: 'memory', title: 'Update everything or a few small parts', load: () => import('./chapters/01-memory') }],
});
