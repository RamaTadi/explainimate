import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.zero-few-shot',
  title: 'Zero-shot and few-shot prompting',
  assumes: 'what a prompt is; the model predicts the next token',
  chapters: [{ slug: 'two-examples-fix-the-format', title: 'Two examples fix the format', load: () => import('./chapters/01-two-examples-fix-the-format') }],
});
