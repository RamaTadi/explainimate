import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.benchmarks',
  title: 'Public benchmarks and contamination',
  assumes: 'why LLM evaluation is hard, models learn from web-scale training text; no code needed',
  chapters: [{ slug: 'leaked-exam', title: 'The model that saw the exam', load: () => import('./chapters/01-leaked-exam') }],
});
