import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.unique-id-generation',
  title: 'Unique ID generation',
  assumes: 'Python 3 for the bit-packing example',
  chapters: [{ slug: 'time-machine-sequence', title: 'Time, machine, sequence', load: () => import('./chapters/01-time-machine-sequence') }],
});
