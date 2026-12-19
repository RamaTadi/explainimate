import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rlaif-constitutional',
  title: 'AI feedback and constitutional training',
  assumes: 'the RLHF pipeline',
  chapters: [{ slug: 'constitution', title: 'Principles instead of human raters', load: () => import('./chapters/01-constitution') }],
});
