import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.model-complexity',
  title: 'Model complexity and capacity',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'capacity-slider', title: 'Turning the capacity knob', load: () => import('./chapters/01-capacity-slider') }],
});
