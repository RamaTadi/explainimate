import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.training-stages-overview',
  title: 'The three stages: pretrain, instruct, align',
  assumes: 'knowing what a large language model is',
  chapters: [{ slug: 'three-stages', title: 'One question, three stages', load: () => import('./chapters/01-three-stages') }],
});
