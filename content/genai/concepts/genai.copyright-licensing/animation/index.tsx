import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.copyright-licensing',
  title: 'Copyright and licensing basics',
  assumes: 'how LLMs are trained on large text collections',
  chapters: [{ slug: 'data-model-output', title: 'Data, model, output', load: () => import('./chapters/01-data-model-output') }],
});
