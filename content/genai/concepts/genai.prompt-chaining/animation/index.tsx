import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-chaining',
  title: 'Prompt chaining and task decomposition',
  assumes: 'how to structure a single prompt; Python 3 for the code',
  chapters: [{ slug: 'pipeline-of-prompts', title: 'A pipeline of small prompts', load: () => import('./chapters/01-pipeline-of-prompts') }],
});
