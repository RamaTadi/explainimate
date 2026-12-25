import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.lime-pdp',
  title: 'LIME and partial dependence',
  assumes: 'a trained model and global feature importance',
  chapters: [{ slug: 'zoom-in-or-sweep-across', title: 'Zoom in, or sweep across', load: () => import('./chapters/01-zoom-in-or-sweep-across') }],
});
