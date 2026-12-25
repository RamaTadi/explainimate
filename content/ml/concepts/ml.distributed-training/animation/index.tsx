import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.distributed-training',
  title: 'Distributed training: data parallelism and mixed precision',
  assumes: 'a training loop and GPUs',
  chapters: [{ slug: 'split-the-batch', title: 'Split the batch', load: () => import('./chapters/01-split-the-batch') }],
});
