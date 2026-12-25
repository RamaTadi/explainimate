import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.correlation-vs-causation',
  title: "Correlation vs causation",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'hidden-cause', title: "The hidden cause", load: () => import('./chapters/01-hidden-cause') }],
});
