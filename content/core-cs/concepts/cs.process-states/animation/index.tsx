import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.process-states',
  title: 'Process states and life cycle',
  assumes: 'The classic five-state model used in OS courses',
  chapters: [{ slug: 'five-states', title: 'Five states, six moves', load: () => import('./chapters/01-five-states') }],
});
