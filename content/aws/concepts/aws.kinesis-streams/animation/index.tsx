import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.kinesis-streams',
  title: 'Kinesis Data Streams',
  assumes: 'A stream of events such as clicks or payments',
  chapters: [{ slug: 'shards-and-positions', title: 'Shards and positions', load: () => import('./chapters/01-shards-and-positions') }],
});
