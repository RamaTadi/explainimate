import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.latency-throughput',
  title: 'Latency, time-to-first-token and throughput',
  assumes: 'an LLM served on a GPU; Python 3 for the arithmetic',
  chapters: [{ slug: 'one-user-vs-the-server', title: 'What one user feels vs what the server delivers', load: () => import('./chapters/01-one-user-vs-the-server') }],
});
