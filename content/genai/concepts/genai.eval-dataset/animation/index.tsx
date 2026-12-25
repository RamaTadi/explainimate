import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.eval-dataset',
  title: 'Building a golden evaluation set and regression tests',
  assumes: 'why LLM evaluation is hard, train/test splits; Python 3 for the code',
  chapters: [{ slug: 'golden-set', title: 'A golden set, rerun on every change', load: () => import('./chapters/01-golden-set') }],
});
