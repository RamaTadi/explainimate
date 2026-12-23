import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.kinesis-firehose',
  title: 'Kinesis Data Firehose and Data Analytics',
  assumes: 'Kinesis Data Streams and a data lake on S3',
  chapters: [{ slug: 'buffer-then-deliver', title: 'Buffer, then deliver', load: () => import('./chapters/01-buffer-then-deliver') }],
});
