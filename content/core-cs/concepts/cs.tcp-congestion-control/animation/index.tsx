import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tcp-congestion-control',
  title: 'Congestion control: slow start and AIMD',
  assumes: 'TCP; classic loss-based congestion control',
  chapters: [{ slug: 'sawtooth', title: 'Slow start and the sawtooth', load: () => import('./chapters/01-sawtooth') }],
});
