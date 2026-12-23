import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.streaming-pipeline',
  title: 'Reference design: real-time analytics pipeline',
  assumes: 'Kinesis Data Streams, Firehose and Athena',
  chapters: [{ slug: 'click-to-dashboard', title: 'From click to dashboard', load: () => import('./chapters/01-click-to-dashboard') }],
});
