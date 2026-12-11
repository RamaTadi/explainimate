import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.gans-intro',
  title: 'Generative adversarial networks',
  assumes: 'backpropagation',
  chapters: [{ slug: 'forger-and-detective', title: 'Forger and detective', load: () => import('./chapters/01-forger-and-detective') }],
});
