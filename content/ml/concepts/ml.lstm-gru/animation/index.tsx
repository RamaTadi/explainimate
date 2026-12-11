import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.lstm-gru',
  title: 'LSTM and GRU',
  assumes: 'recurrent networks and the vanishing-gradient problem',
  chapters: [{ slug: 'gated-memory', title: 'Gates around a memory conveyor', load: () => import('./chapters/01-gated-memory') }],
});
