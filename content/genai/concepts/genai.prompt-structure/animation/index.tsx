import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-structure',
  title: 'Clear instructions, role, context, format and templates',
  assumes: 'what a prompt is; Python 3 for the code',
  chapters: [{ slug: 'blocks-to-template', title: 'From blocks to a template', load: () => import('./chapters/01-blocks-to-template') }],
});
