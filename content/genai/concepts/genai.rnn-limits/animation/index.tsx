import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.rnn-limits',
  title: 'Why sequences needed something better than RNNs',
  assumes: 'Recurrent neural networks and seq2seq attention',
  chapters: [{ slug: 'fading-memory', title: 'One fading memory, one word at a time', load: () => import('./chapters/01-fading-memory') }],
});
