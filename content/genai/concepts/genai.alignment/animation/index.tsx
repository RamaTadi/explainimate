import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.alignment',
  title: 'Alignment: helpful, honest, harmless',
  assumes: 'how a chat model is trained: pretraining, instruction tuning, RLHF',
  chapters: [{ slug: 'three-dials', title: 'One request, before and after alignment', load: () => import('./chapters/01-three-dials') }],
});
