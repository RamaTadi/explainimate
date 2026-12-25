import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.sequence-data',
  title: 'Sequence data and why order matters',
  assumes: 'what an MLP (fully connected network) is',
  chapters: [{ slug: 'who-bit-whom', title: 'Who bit whom?', load: () => import('./chapters/01-who-bit-whom') }],
});
