import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.llm-eval-basics',
  title: 'Why evaluating LLMs is hard',
  assumes: 'what an LLM is; no code needed',
  chapters: [{ slug: 'many-right-answers', title: 'Many right answers, no single label', load: () => import('./chapters/01-many-right-answers') }],
});
