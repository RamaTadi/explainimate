import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.seq2seq-attention-intro',
  title: 'Seq2seq and the limits of RNNs (hand-off to attention)',
  assumes: 'LSTMs and word embeddings',
  chapters: [{ slug: 'bottleneck-to-attention', title: 'From one squeezed vector to looking back', load: () => import('./chapters/01-bottleneck-to-attention') }],
});
