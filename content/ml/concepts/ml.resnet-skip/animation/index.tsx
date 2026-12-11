import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.resnet-skip',
  title: 'Skip connections and ResNet',
  assumes: 'CNN layers, backpropagation and vanishing gradients',
  chapters: [{ slug: 'add-the-input-back', title: 'Add the input back', load: () => import('./chapters/01-add-the-input-back') }],
});
