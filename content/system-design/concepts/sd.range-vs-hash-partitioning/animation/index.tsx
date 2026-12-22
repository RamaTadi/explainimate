import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.range-vs-hash-partitioning',
  title: 'Range vs hash partitioning',
  assumes: 'a table sharded across three servers',
  chapters: [{ slug: 'same-keys-two-rules', title: 'Same keys, two rules', load: () => import('./chapters/01-same-keys-two-rules') }],
});
