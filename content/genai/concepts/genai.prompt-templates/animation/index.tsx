import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-templates',
  title: 'Prompt templates and variables',
  assumes: 'what a prompt is; Python 3 string formatting',
  chapters: [{ slug: 'one-template-many-prompts', title: 'One template, many prompts', load: () => import('./chapters/01-one-template-many-prompts') }],
});
