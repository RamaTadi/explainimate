import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-injection',
  title: 'Prompt injection',
  assumes: 'chat roles and system prompts',
  chapters: [{ slug: 'hidden-instruction', title: 'A hidden line hijacks the assistant', load: () => import('./chapters/01-hidden-instruction') }],
});
