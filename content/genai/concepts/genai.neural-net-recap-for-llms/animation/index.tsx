import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.neural-net-recap-for-llms',
  title: "Neural network recap for LLMs",
  assumes: "layers of a neural network (MLP)",
  chapters: [{ slug: 'weights-learn', title: "Weights that learn, then billions of them", load: () => import('./chapters/01-weights-learn') }],
});
