import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.adaptive-optimizers',
  title: 'Optimizers: momentum, RMSProp and Adam',
  assumes: 'gradient descent and mini-batch SGD',
  chapters: [{ slug: 'three-balls-one-ravine', title: 'Three balls, one ravine', load: () => import('./chapters/01-three-balls-one-ravine') }],
});
