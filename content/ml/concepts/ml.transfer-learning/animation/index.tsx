import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.transfer-learning',
  title: 'Transfer learning and fine-tuning a pretrained CNN',
  assumes: 'CNN layers and their feature hierarchy',
  chapters: [{ slug: 'borrow-a-trained-network', title: 'Borrow a trained network', load: () => import('./chapters/01-borrow-a-trained-network') }],
});
