import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.human-eval',
  title: 'Human evaluation and annotation',
  assumes: 'why LLM evaluation is hard; fractions',
  chapters: [{ slug: 'raters-agree', title: 'Raters, rubrics and agreement', load: () => import('./chapters/01-raters-agree') }],
});
