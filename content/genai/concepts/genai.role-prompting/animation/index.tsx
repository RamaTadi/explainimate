import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.role-prompting',
  title: 'Role and persona prompting',
  assumes: 'what a prompt is and the system message; Python 3 for the code',
  chapters: [{ slug: 'same-question-new-voice', title: 'Same question, new voice', load: () => import('./chapters/01-same-question-new-voice') }],
});
