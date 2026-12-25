import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.distillation',
  title: 'Knowledge distillation',
  assumes: 'next-token probabilities and pretraining; Python 3',
  chapters: [{ slug: 'teacher-student', title: 'A small student copies a big teacher', load: () => import('./chapters/01-teacher-student') }],
});
